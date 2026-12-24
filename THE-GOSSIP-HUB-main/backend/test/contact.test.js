const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const http = require("node:http");
const express = require("express");

const AppError = require("../utils/AppError");
const Inquiry = require("../models/Inquiry");
const errorHandler = require("../middleware/errorHandler");
const contactRoutes = require("../routes/contactRoutes");
const {
  createInquiry,
  listInquiries,
  updateInquiryStatus,
} = require("../controllers/contactController");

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

function makeQueryMock(result) {
  const state = { filter: null, sort: null, skip: null, limit: null };
  const find = (filter) => {
    state.filter = filter;
    return {
      sort(spec) {
        state.sort = spec;
        return this;
      },
      skip(n) {
        state.skip = n;
        return this;
      },
      limit: async (n) => {
        state.limit = n;
        return result;
      },
    };
  };
  return { state, find };
}

describe("Inquiry model validation", () => {
  it("accepts a valid inquiry, trims fields, and defaults status to new", async () => {
    const inquiry = new Inquiry({
      name: "  Asha Verma  ",
      phone: "9876543210",
      message: "  Do you host birthday bookings?  ",
    });

    await inquiry.validate();
    assert.equal(inquiry.name, "Asha Verma");
    assert.equal(inquiry.phone, "9876543210");
    assert.equal(inquiry.message, "Do you host birthday bookings?");
    assert.equal(inquiry.status, "new");
  });

  it("rejects invalid name, phone, message, and status", async () => {
    const invalid = new Inquiry({
      name: "A",
      phone: "12345",
      message: "Hi",
      status: "pending",
    });

    await assert.rejects(
      () => invalid.validate(),
      (err) => {
        assert.equal(err.name, "ValidationError");
        assert.ok(err.errors.name);
        assert.ok(err.errors.phone);
        assert.ok(err.errors.message);
        assert.ok(err.errors.status);
        return true;
      }
    );

    const tooLong = new Inquiry({
      name: "N".repeat(61),
      phone: "9876543210",
      message: "M".repeat(1001),
    });

    await assert.rejects(
      () => tooLong.validate(),
      (err) => Boolean(err.errors.name && err.errors.message)
    );
  });
});

describe("contactController", () => {
  it("createInquiry validates, trims, normalizes phone, and ignores supplied status", async (t) => {
    let savedDoc = null;
    t.mock.method(Inquiry, "create", async (doc) => {
      savedDoc = doc;
      return { _id: "inq-1", status: "new", ...doc };
    });

    const { res, error } = await runHandler(createInquiry, {
      body: {
        name: "  Rohan Singh  ",
        phone: "+91 98765 43210",
        message: "  Are you open on Sundays?  ",
        status: "resolved",
      },
    });

    assert.equal(error, null);
    assert.equal(res.statusCode, 201);
    assert.deepEqual(savedDoc, {
      name: "Rohan Singh",
      phone: "9876543210",
      message: "Are you open on Sundays?",
    });
    assert.equal("status" in savedDoc, false);
    assert.equal(res.body.status, "new");
  });

  it("createInquiry rejects invalid bodies and inputs without saving", async (t) => {
    const createSpy = t.mock.method(Inquiry, "create", async () => {
      throw new Error("Inquiry.create should not be called");
    });

    const invalidBodies = [
      undefined,
      null,
      [],
      "not-json",
      { name: " ", phone: "9876543210", message: "Hello there" },
      { name: "A", phone: "9876543210", message: "Hello there" },
      { name: 123, phone: "9876543210", message: "Hello there" },
      { name: "N".repeat(61), phone: "9876543210", message: "Hello there" },
      { name: "Asha", phone: "5123456789", message: "Hello there" },
      { name: "Asha", phone: "", message: "Hello there" },
      { name: "Asha", phone: "9876543210", message: "   " },
      { name: "Asha", phone: "9876543210", message: "Hi" },
      { name: "Asha", phone: "9876543210", message: 99999 },
      { name: "Asha", phone: "9876543210", message: "M".repeat(1001) },
    ];

    for (const body of invalidBodies) {
      const { error } = await runHandler(createInquiry, { body });
      assert.ok(error instanceof AppError, `Expected AppError for body: ${JSON.stringify(body)}`);
      assert.equal(error.status, 400);
    }

    assert.equal(createSpy.mock.callCount(), 0);
  });

  it("listInquiries paginates, sorts newest first, and caps limit at 100", async (t) => {
    const mock = makeQueryMock([{ _id: "inq-1", status: "new" }]);
    t.mock.method(Inquiry, "find", mock.find);

    const def = await runHandler(listInquiries, { query: {} });
    assert.equal(def.error, null);
    assert.equal(def.res.statusCode, 200);
    assert.deepEqual(mock.state, {
      filter: {},
      sort: { createdAt: -1 },
      skip: 0,
      limit: 20,
    });

    const paged = await runHandler(listInquiries, {
      query: { status: "resolved", page: "3", limit: "250" },
    });
    assert.equal(paged.error, null);
    assert.deepEqual(mock.state, {
      filter: { status: "resolved" },
      sort: { createdAt: -1 },
      skip: 200,
      limit: 100,
    });

    const clamped = await runHandler(listInquiries, {
      query: { page: "-2", limit: "-5" },
    });
    assert.equal(clamped.error, null);
    assert.equal(mock.state.skip, 0);
    assert.equal(mock.state.limit, 1);
  });

  it("listInquiries rejects invalid status filter", async () => {
    const { error } = await runHandler(listInquiries, { query: { status: "archived" } });
    assert.ok(error instanceof AppError);
    assert.equal(error.status, 400);
  });

  it("updateInquiryStatus updates status and handles invalid input or missing inquiry", async (t) => {
    const updatedDoc = { _id: "inq-1", status: "resolved" };
    t.mock.method(Inquiry, "findByIdAndUpdate", async (id, update) =>
      id === "inq-1" ? { ...updatedDoc, ...update } : null
    );

    const ok = await runHandler(updateInquiryStatus, {
      params: { id: "inq-1" },
      body: { status: "resolved" },
    });
    assert.equal(ok.error, null);
    assert.equal(ok.res.statusCode, 200);
    assert.equal(ok.res.body.status, "resolved");

    const reopen = await runHandler(updateInquiryStatus, {
      params: { id: "inq-1" },
      body: { status: "new" },
    });
    assert.equal(reopen.error, null);
    assert.equal(reopen.res.body.status, "new");

    const badBody = await runHandler(updateInquiryStatus, {
      params: { id: "inq-1" },
      body: undefined,
    });
    assert.ok(badBody.error instanceof AppError);
    assert.equal(badBody.error.status, 400);

    const badStatus = await runHandler(updateInquiryStatus, {
      params: { id: "inq-1" },
      body: { status: "closed" },
    });
    assert.ok(badStatus.error instanceof AppError);
    assert.equal(badStatus.error.status, 400);

    const missing = await runHandler(updateInquiryStatus, {
      params: { id: "missing" },
      body: { status: "resolved" },
    });
    assert.ok(missing.error instanceof AppError);
    assert.equal(missing.error.status, 404);
  });
});

describe("contactRoutes HTTP middleware", () => {
  it("handles malformed JSON, enforces staff auth, and rate limits POST /api/contact", async (t) => {
    t.mock.method(Inquiry, "create", async (doc) => ({ _id: "inq-1", status: "new", ...doc }));

    const app = express();
    app.use(express.json());
    app.use("/api/contact", contactRoutes);
    app.use(errorHandler);

    const server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, resolve));
    const { port } = server.address();
    const baseUrl = `http://127.0.0.1:${port}/api/contact`;

    try {
      const badJson = await fetch(baseUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: "{bad",
      });
      assert.equal(badJson.status, 400);
      assert.equal((await badJson.json()).message, "Invalid JSON");

      const unauthGet = await fetch(baseUrl);
      assert.equal(unauthGet.status, 401);

      const unauthPatch = await fetch(`${baseUrl}/inq-1/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "resolved" }),
      });
      assert.equal(unauthPatch.status, 401);

      const payload = JSON.stringify({
        name: "Asha Verma",
        phone: "9876543210",
        message: "Checking cafe timings today",
      });
      for (let i = 0; i < 10; i++) {
        const res = await fetch(baseUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: payload,
        });
        assert.equal(res.status, 201);
      }

      const limited = await fetch(baseUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: payload,
      });
      assert.equal(limited.status, 429);
      assert.match((await limited.json()).message, /Too many inquiries/);
    } finally {
      await new Promise((resolve) => server.close(resolve));
    }
  });
});
