const { describe, it, beforeEach, afterEach } = require("node:test");
const assert = require("node:assert/strict");
const http = require("node:http");
const express = require("express");
const mongoose = require("mongoose");

const AppError = require("../utils/AppError");
const Order = require("../models/Order");
const MenuItem = require("../models/MenuItem");
const errorHandler = require("../middleware/errorHandler");
const { parseOrderDetails } = require("../utils/orderHelpers");
const { createOrder, reorder, listOrders, updateStatus } = require("../controllers/orderController");
const { MAX_HOSTEL_NAME_LENGTH } = require("../config/constants");

function assertAppError(fn, expectedStatus, messagePattern) {
  assert.throws(fn, (err) => {
    assert.ok(err instanceof AppError, `Expected AppError, got ${err}`);
    assert.equal(err.status, expectedStatus);
    if (messagePattern) {
      assert.match(err.message, messagePattern);
    }
    return true;
  });
}

function makeRes() {
  return {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(data) {
      this.body = data;
      return this;
    },
  };
}

async function runHandler(handler, req) {
  const res = makeRes();
  let error = null;
  await handler(req, res, (err) => {
    error = err;
  });
  return { res, error };
}

function makeOrderPayload(overrides = {}) {
  return {
    customer: new mongoose.Types.ObjectId(),
    items: [
      {
        menuItem: new mongoose.Types.ObjectId(),
        name: "Cold Coffee",
        variantLabel: "Regular",
        price: 120,
        quantity: 1,
      },
    ],
    total: 120,
    ...overrides,
  };
}

describe("Order model validation for delivery", () => {
  it("accepts a valid delivery order and trims hostelName", async () => {
    const order = new Order(
      makeOrderPayload({
        orderType: "delivery",
        hostelName: "  Block A Hostel  ",
        deliveryPhone: "9876543210",
      })
    );

    await order.validate();
    assert.equal(order.hostelName, "Block A Hostel");
    assert.equal(order.deliveryPhone, "9876543210");
  });

  it("requires hostelName and deliveryPhone for delivery orders", async () => {
    const order = new Order(makeOrderPayload({ orderType: "delivery" }));

    await assert.rejects(
      () => order.validate(),
      (err) => {
        assert.equal(err.name, "ValidationError");
        assert.ok(err.errors.hostelName);
        assert.ok(err.errors.deliveryPhone);
        return true;
      }
    );
  });

  it("rejects blank or oversized hostelName and invalid deliveryPhone", async () => {
    const blank = new Order(
      makeOrderPayload({
        orderType: "delivery",
        hostelName: "   ",
        deliveryPhone: "9876543210",
      })
    );
    await assert.rejects(() => blank.validate(), (err) => Boolean(err.errors.hostelName));

    const tooLong = new Order(
      makeOrderPayload({
        orderType: "delivery",
        hostelName: "H".repeat(MAX_HOSTEL_NAME_LENGTH + 1),
        deliveryPhone: "9876543210",
      })
    );
    await assert.rejects(() => tooLong.validate(), (err) => Boolean(err.errors.hostelName));

    const badPhone = new Order(
      makeOrderPayload({
        orderType: "delivery",
        hostelName: "Block B",
        deliveryPhone: "12345",
      })
    );
    await assert.rejects(() => badPhone.validate(), (err) => Boolean(err.errors.deliveryPhone));
  });

  it("does not require hostelName or deliveryPhone for dinein or preorder", async () => {
    const dinein = new Order(makeOrderPayload({ orderType: "dinein", tableNumber: 4 }));
    await dinein.validate();

    const preorder = new Order(
      makeOrderPayload({ orderType: "preorder", pickupTime: new Date(Date.now() + 60 * 60 * 1000) })
    );
    await preorder.validate();
  });
});

describe("parseOrderDetails for delivery and invalid bodies", () => {
  const customer = { _id: "cust-1", phone: "+91 98765 43210" };
  let originalSecret;

  beforeEach(() => {
    originalSecret = process.env.TABLE_QR_SECRET;
  });

  afterEach(() => {
    if (originalSecret === undefined) {
      delete process.env.TABLE_QR_SECRET;
    } else {
      process.env.TABLE_QR_SECRET = originalSecret;
    }
  });

  it("trims hostelName, normalizes customer phone, and ignores request phone or extra fields", () => {
    process.env.TABLE_QR_SECRET = "test-table-qr-secret-key-at-least-32-chars";
    const details = parseOrderDetails(
      {
        orderType: "delivery",
        hostelName: "  Tagore Hall  ",
        deliveryPhone: "9111111111",
        phone: "9222222222",
        tableNumber: 3,
        tableToken: "ignored",
        pickupTime: "2026-12-25T10:00:00Z",
      },
      customer
    );

    assert.deepEqual(details, {
      orderType: "delivery",
      hostelName: "Tagore Hall",
      deliveryPhone: "9876543210",
    });
  });

  it("works when TABLE_QR_SECRET is unset", () => {
    delete process.env.TABLE_QR_SECRET;
    const details = parseOrderDetails(
      { orderType: "delivery", hostelName: "Girls Hostel C" },
      { phone: "9876543210" }
    );

    assert.deepEqual(details, {
      orderType: "delivery",
      hostelName: "Girls Hostel C",
      deliveryPhone: "9876543210",
    });
  });

  it("rejects missing, non-string, blank, or too-long hostelName", () => {
    for (const hostelName of [undefined, null, 123, {}, [], "", "   "]) {
      assertAppError(
        () => parseOrderDetails({ orderType: "delivery", hostelName }, customer),
        400,
        /hostel name/i
      );
    }

    assertAppError(
      () =>
        parseOrderDetails(
          { orderType: "delivery", hostelName: "A".repeat(MAX_HOSTEL_NAME_LENGTH + 1) },
          customer
        ),
      400,
      /at most/
    );
  });

  it("rejects missing or invalid authenticated customer phone", () => {
    assertAppError(() => parseOrderDetails({ orderType: "delivery", hostelName: "Block A" }), 400, /phone|mobile/i);
    assertAppError(
      () => parseOrderDetails({ orderType: "delivery", hostelName: "Block A" }, { phone: "12345" }),
      400,
      /phone|mobile/i
    );
    assertAppError(
      () =>
        parseOrderDetails(
          { orderType: "delivery", hostelName: "Block A", deliveryPhone: "9876543210" },
          { phone: "" }
        ),
      400,
      /phone|mobile/i
    );
  });

  it("returns 400 for missing or non-object order bodies", () => {
    for (const body of [undefined, null, "not-json", 42, true, []]) {
      assertAppError(() => parseOrderDetails(body, customer), 400, /valid JSON object/);
    }
  });
});

describe("orderController hostel delivery integration", () => {
  const menuItem = {
    _id: "menu-1",
    name: "Cold Coffee",
    available: true,
    variants: [{ label: "Regular", price: 120 }],
  };
  const customer = { _id: "cust-1", phone: "9876543210" };

  it("createOrder saves hostelName and customer phone, ignoring spoofed deliveryPhone", async (t) => {
    let savedDoc = null;
    t.mock.method(Order, "countDocuments", async () => 0);
    t.mock.method(MenuItem, "find", async () => [menuItem]);
    t.mock.method(Order, "create", async (doc) => {
      savedDoc = doc;
      return { _id: "order-1", ...doc };
    });

    const { res, error } = await runHandler(createOrder, {
      customer,
      body: {
        orderType: "delivery",
        hostelName: "  Block A  ",
        deliveryPhone: "9111111111",
        paymentMethod: "upi",
        note: "Call at gate",
        items: [{ menuItemId: "menu-1", variantLabel: "Regular", quantity: 2 }],
      },
    });

    assert.equal(error, null);
    assert.equal(res.statusCode, 201);
    assert.equal(savedDoc.orderType, "delivery");
    assert.equal(savedDoc.hostelName, "Block A");
    assert.equal(savedDoc.deliveryPhone, "9876543210");
    assert.equal(savedDoc.paymentMethod, "upi");
    assert.equal(savedDoc.note, "Call at gate");
    assert.equal(savedDoc.total, 240);
  });

  it("createOrder returns 400 for missing body or invalid hostelName without saving", async (t) => {
    const createSpy = t.mock.method(Order, "create", async () => {
      throw new Error("Order.create should not be called");
    });

    const missingBody = await runHandler(createOrder, { customer, body: undefined });
    assert.ok(missingBody.error instanceof AppError);
    assert.equal(missingBody.error.status, 400);

    const badHostel = await runHandler(createOrder, {
      customer,
      body: {
        orderType: "delivery",
        hostelName: "   ",
        items: [{ menuItemId: "menu-1", variantLabel: "Regular", quantity: 1 }],
      },
    });
    assert.ok(badHostel.error instanceof AppError);
    assert.equal(badHostel.error.status, 400);
    assert.equal(createSpy.mock.callCount(), 0);
  });

  it("returns 400 for malformed JSON order request body", async () => {
    const app = express();
    app.use(express.json());
    app.post("/api/orders", (req, res, next) => {
      req.customer = customer;
      next();
    }, createOrder);
    app.use(errorHandler);

    const server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, resolve));
    const { port } = server.address();

    try {
      const response = await fetch(`http://127.0.0.1:${port}/api/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: "{invalid json",
      });
      const data = await response.json();

      assert.equal(response.status, 400);
      assert.equal(data.message, "Invalid JSON");
    } finally {
      await new Promise((resolve) => server.close(resolve));
    }
  });

  it("reorder supports delivery using authenticated customer phone and preserves paymentMethod", async (t) => {
    let savedDoc = null;
    t.mock.method(Order, "findOne", async () => ({
      _id: "old-order",
      orderType: "delivery",
      hostelName: "Old Hostel",
      deliveryPhone: "9000000000",
      paymentMethod: "upi",
      items: [
        { menuItem: "menu-1", name: "Cold Coffee", variantLabel: "Regular", quantity: 1, note: "" },
      ],
    }));
    t.mock.method(Order, "countDocuments", async () => 0);
    t.mock.method(MenuItem, "find", async () => [menuItem]);
    t.mock.method(Order, "create", async (doc) => {
      savedDoc = doc;
      return { _id: "new-order", ...doc };
    });

    const { res, error } = await runHandler(reorder, {
      params: { id: "old-order" },
      customer,
      body: {
        orderType: "delivery",
        hostelName: "  New Hostel  ",
        deliveryPhone: "9111111111",
      },
    });

    assert.equal(error, null);
    assert.equal(res.statusCode, 201);
    assert.equal(savedDoc.orderType, "delivery");
    assert.equal(savedDoc.hostelName, "New Hostel");
    assert.equal(savedDoc.deliveryPhone, "9876543210");
    assert.equal(savedDoc.paymentMethod, "upi");
    assert.deepEqual(res.body.skipped, []);
  });

  it("reorder returns 400 for missing body or hostelName without saving", async (t) => {
    t.mock.method(Order, "findOne", async () => ({
      _id: "old-order",
      paymentMethod: "counter",
      items: [
        { menuItem: "menu-1", name: "Cold Coffee", variantLabel: "Regular", quantity: 1, note: "" },
      ],
    }));
    const createSpy = t.mock.method(Order, "create", async () => {
      throw new Error("Order.create should not be called");
    });

    const missingBody = await runHandler(reorder, {
      params: { id: "old-order" },
      customer,
      body: undefined,
    });
    assert.ok(missingBody.error instanceof AppError);
    assert.equal(missingBody.error.status, 400);

    const missingHostel = await runHandler(reorder, {
      params: { id: "old-order" },
      customer,
      body: { orderType: "delivery" },
    });
    assert.ok(missingHostel.error instanceof AppError);
    assert.equal(missingHostel.error.status, 400);
    assert.equal(createSpy.mock.callCount(), 0);
  });

  it("listOrders filters by orderType=delivery and includes hostelName and deliveryPhone", async (t) => {
    let capturedFilter = null;
    let capturedPopulate = null;
    let capturedSort = null;
    const deliveryOrder = {
      _id: "order-d1",
      orderType: "delivery",
      hostelName: "Block A",
      deliveryPhone: "9876543210",
      customer: { _id: "cust-1", name: "Asha", phone: "9876543210" },
    };

    t.mock.method(Order, "find", (filter) => {
      capturedFilter = filter;
      return {
        populate(path, select) {
          capturedPopulate = { path, select };
          return this;
        },
        sort(spec) {
          capturedSort = spec;
          return this;
        },
        limit: async () => [deliveryOrder],
      };
    });

    const { res, error } = await runHandler(listOrders, {
      query: { orderType: "delivery" },
    });

    assert.equal(error, null);
    assert.equal(res.statusCode, 200);
    assert.deepEqual(capturedFilter, { orderType: "delivery" });
    assert.deepEqual(capturedPopulate, { path: "customer", select: "name phone" });
    assert.deepEqual(capturedSort, { createdAt: -1 });
    assert.equal(res.body[0].hostelName, "Block A");
    assert.equal(res.body[0].deliveryPhone, "9876543210");
  });

  it("listOrders keeps preorder sorting and rejects invalid orderType", async (t) => {
    let capturedSort = null;
    t.mock.method(Order, "find", () => ({
      populate() {
        return this;
      },
      sort(spec) {
        capturedSort = spec;
        return this;
      },
      limit: async () => [],
    }));

    const preorderRes = await runHandler(listOrders, { query: { orderType: "preorder" } });
    assert.equal(preorderRes.error, null);
    assert.deepEqual(capturedSort, { pickupTime: 1 });

    const invalidRes = await runHandler(listOrders, { query: { orderType: "takeaway" } });
    assert.ok(invalidRes.error instanceof AppError);
    assert.equal(invalidRes.error.status, 400);
    assert.equal(invalidRes.error.message, "Invalid orderType");
  });

  it("updateStatus preserves normal status transitions for delivery orders", async (t) => {
    t.mock.method(Order, "findById", async () => ({
      _id: "order-d1",
      orderType: "delivery",
      hostelName: "Block A",
      deliveryPhone: "9876543210",
      status: "placed",
    }));
    t.mock.method(Order, "findOneAndUpdate", async (query, update) => ({
      _id: query._id,
      orderType: "delivery",
      hostelName: "Block A",
      deliveryPhone: "9876543210",
      status: update.$set.status,
    }));

    const { res, error } = await runHandler(updateStatus, {
      params: { id: "order-d1" },
      body: { status: "preparing" },
    });

    assert.equal(error, null);
    assert.equal(res.statusCode, 200);
    assert.equal(res.body.order.status, "preparing");
    assert.equal(res.body.loyalty, null);
  });
});
