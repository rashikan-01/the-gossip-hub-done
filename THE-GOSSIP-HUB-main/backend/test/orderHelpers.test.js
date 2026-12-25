const { describe, it, beforeEach, afterEach } = require("node:test");
const assert = require("node:assert/strict");
const crypto = require("node:crypto");

const AppError = require("../utils/AppError");
const Order = require("../models/Order");
const MenuItem = require("../models/MenuItem");
const { parseOrderDetails } = require("../utils/orderHelpers");
const { makeTableToken } = require("../utils/tableQr");
const { createOrder, reorder } = require("../controllers/orderController");
const {
  MAX_TABLES,
  PREORDER_MIN_MINUTES,
  PREORDER_MAX_DAYS,
} = require("../config/constants");

const TEST_SECRET = "test-table-qr-secret-key-at-least-32-chars";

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

function futureISO(minutesFromNow) {
  return new Date(Date.now() + minutesFromNow * 60 * 1000).toISOString();
}

describe("parseOrderDetails with table QR", () => {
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

  describe("dine-in when QR ordering is enabled", () => {
    beforeEach(() => {
      process.env.TABLE_QR_SECRET = TEST_SECRET;
    });

    it("returns resolved tableNumber for a valid QR token without leaking tableToken", () => {
      const tableToken = makeTableToken(7);
      const details = parseOrderDetails({ orderType: "dinein", tableToken });

      assert.deepEqual(details, { orderType: "dinein", tableNumber: 7 });
      assert.equal("tableToken" in details, false);
    });

    it("allows a matching tableNumber alongside a valid QR token", () => {
      const tableToken = makeTableToken(9);
      const details = parseOrderDetails({ orderType: "dinein", tableToken, tableNumber: 9 });

      assert.deepEqual(details, { orderType: "dinein", tableNumber: 9 });
    });

    it("rejects missing tokens even when tableNumber is provided", () => {
      assertAppError(
        () => parseOrderDetails({ orderType: "dinein", tableNumber: 7 }),
        400,
        /QR code/
      );
      assertAppError(
        () => parseOrderDetails({ orderType: "dinein", tableToken: "" }),
        400,
        /QR code/
      );
    });

    it("rejects tampered tokens and tokens signed with the wrong secret", () => {
      const [, sig] = makeTableToken(4).split(".");
      assertAppError(
        () => parseOrderDetails({ orderType: "dinein", tableToken: `8.${sig}` }),
        400,
        /Invalid table QR code/
      );

      const flipped = sig[0] === "A" ? `B${sig.slice(1)}` : `A${sig.slice(1)}`;
      assertAppError(
        () => parseOrderDetails({ orderType: "dinein", tableToken: `4.${flipped}` }),
        400,
        /Invalid table QR code/
      );

      const wrongSig = crypto.createHmac("sha256", "other-secret").update("4").digest("base64url");
      assertAppError(
        () => parseOrderDetails({ orderType: "dinein", tableToken: `4.${wrongSig}` }),
        400,
        /Invalid table QR code/
      );
    });

    it("rejects conflicting tableNumber alongside a valid QR token", () => {
      const tableToken = makeTableToken(5);
      assertAppError(
        () => parseOrderDetails({ orderType: "dinein", tableToken, tableNumber: 6 }),
        400,
        /does not match/
      );
    });
  });

  describe("dine-in when QR ordering is disabled", () => {
    beforeEach(() => {
      delete process.env.TABLE_QR_SECRET;
    });

    it("preserves manual tableNumber ordering", () => {
      assert.deepEqual(parseOrderDetails({ orderType: "dinein", tableNumber: 12 }), {
        orderType: "dinein",
        tableNumber: 12,
      });
      assert.deepEqual(parseOrderDetails({ orderType: "dinein", tableNumber: "3" }), {
        orderType: "dinein",
        tableNumber: 3,
      });
    });

    it("rejects invalid and out-of-range tableNumber values", () => {
      assertAppError(
        () => parseOrderDetails({ orderType: "dinein", tableNumber: 0 }),
        400,
        /Table number/
      );
      assertAppError(
        () => parseOrderDetails({ orderType: "dinein", tableNumber: MAX_TABLES + 1 }),
        400,
        /Table number/
      );
    });
  });

  describe("preorders and orderType validation", () => {
    it("keeps preorder behavior unchanged with QR enabled or disabled", () => {
      const pickupTime = futureISO(PREORDER_MIN_MINUTES + 30);

      process.env.TABLE_QR_SECRET = TEST_SECRET;
      const enabled = parseOrderDetails({
        orderType: "preorder",
        pickupTime,
        tableToken: "ignored-token",
      });
      assert.equal(enabled.orderType, "preorder");
      assert.equal(enabled.pickupTime.toISOString(), pickupTime);
      assert.equal("tableNumber" in enabled, false);

      delete process.env.TABLE_QR_SECRET;
      const disabled = parseOrderDetails({ orderType: "preorder", pickupTime });
      assert.equal(disabled.orderType, "preorder");
      assert.equal(disabled.pickupTime.toISOString(), pickupTime);
    });

    it("still validates pickupTime boundaries and invalid dates", () => {
      process.env.TABLE_QR_SECRET = TEST_SECRET;

      assertAppError(
        () => parseOrderDetails({ orderType: "preorder", pickupTime: "not-a-date" }),
        400,
        /valid pickup time/
      );
      assertAppError(
        () => parseOrderDetails({ orderType: "preorder", pickupTime: futureISO(PREORDER_MIN_MINUTES - 5) }),
        400,
        /at least/
      );
      assertAppError(
        () =>
          parseOrderDetails({
            orderType: "preorder",
            pickupTime: futureISO(PREORDER_MAX_DAYS * 24 * 60 + 60),
          }),
        400,
        /up to/
      );
    });

    it("rejects invalid orderType", () => {
      assertAppError(
        () => parseOrderDetails({ orderType: "takeaway" }),
        400,
        /dinein, preorder or delivery/
      );
    });
  });
});

describe("orderController dine-in QR integration", () => {
  const menuItem = {
    _id: "menu-1",
    name: "Cold Coffee",
    available: true,
    variants: [{ label: "Regular", price: 120 }],
  };
  let originalSecret;

  beforeEach(() => {
    originalSecret = process.env.TABLE_QR_SECRET;
    process.env.TABLE_QR_SECRET = TEST_SECRET;
  });

  afterEach(() => {
    if (originalSecret === undefined) {
      delete process.env.TABLE_QR_SECRET;
    } else {
      process.env.TABLE_QR_SECRET = originalSecret;
    }
  });

  it("createOrder saves the resolved tableNumber and omits tableToken", async (t) => {
    let savedDoc = null;
    t.mock.method(Order, "countDocuments", async () => 0);
    t.mock.method(MenuItem, "find", async () => [menuItem]);
    t.mock.method(Order, "create", async (doc) => {
      savedDoc = doc;
      return { _id: "order-1", ...doc };
    });

    const tableToken = makeTableToken(11);
    const { res, error } = await runHandler(createOrder, {
      customer: { _id: "cust-1" },
      body: {
        orderType: "dinein",
        tableToken,
        items: [{ menuItemId: "menu-1", variantLabel: "Regular", quantity: 2, note: "less sugar" }],
      },
    });

    assert.equal(error, null);
    assert.equal(res.statusCode, 201);
    assert.equal(savedDoc.tableNumber, 11);
    assert.equal("tableToken" in savedDoc, false);
    assert.equal(savedDoc.total, 240);
  });

  it("createOrder rejects missing token before creating an order", async (t) => {
    const createSpy = t.mock.method(Order, "create", async () => {
      throw new Error("Order.create should not be called");
    });

    const { error } = await runHandler(createOrder, {
      customer: { _id: "cust-1" },
      body: {
        orderType: "dinein",
        tableNumber: 11,
        items: [{ menuItemId: "menu-1", variantLabel: "Regular", quantity: 1 }],
      },
    });

    assert.ok(error instanceof AppError);
    assert.equal(error.status, 400);
    assert.equal(createSpy.mock.callCount(), 0);
  });

  it("reorder validates tableToken and saves the resolved tableNumber", async (t) => {
    let savedDoc = null;
    t.mock.method(Order, "findOne", async () => ({
      _id: "old-order",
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

    const tableToken = makeTableToken(15);
    const { res, error } = await runHandler(reorder, {
      params: { id: "old-order" },
      customer: { _id: "cust-1" },
      body: { orderType: "dinein", tableToken },
    });

    assert.equal(error, null);
    assert.equal(res.statusCode, 201);
    assert.equal(savedDoc.tableNumber, 15);
    assert.equal("tableToken" in savedDoc, false);
    assert.equal(savedDoc.paymentMethod, "upi");
  });

  it("reorder rejects conflicting tableNumber before creating an order", async (t) => {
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

    const { error } = await runHandler(reorder, {
      params: { id: "old-order" },
      customer: { _id: "cust-1" },
      body: { orderType: "dinein", tableToken: makeTableToken(15), tableNumber: 16 },
    });

    assert.ok(error instanceof AppError);
    assert.equal(error.status, 400);
    assert.match(error.message, /does not match/);
    assert.equal(createSpy.mock.callCount(), 0);
  });
});
