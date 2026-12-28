const { describe, it, beforeEach, afterEach } = require("node:test");
const assert = require("node:assert/strict");
const http = require("node:http");
const express = require("express");
const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");

const AppError = require("../utils/AppError");
const CafeInfo = require("../models/CafeInfo");
const Staff = require("../models/Staff");
const cafeData = require("../data/cafeData");
const errorHandler = require("../middleware/errorHandler");
const cafeRoutes = require("../routes/cafeRoutes");
const { getCafeInfo, upsertCafeInfo } = require("../controllers/cafeController");

const TEST_JWT_SECRET = "test-jwt-secret-key-at-least-32-chars";
const OWNER_ID = new mongoose.Types.ObjectId().toString();
const STAFF_ID = new mongoose.Types.ObjectId().toString();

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

describe("CafeInfo model validation", () => {
  it("validates seed data from cafeData.js with singleton key main and null missing fields", async () => {
    const doc = new CafeInfo(cafeData);
    await doc.validate();

    assert.equal(doc.key, "main");
    assert.equal(doc.name, "Gossip Hub");
    assert.equal(doc.story.length, 2);
    assert.equal(doc.openingHours, null);
    assert.equal(doc.address, null);
    assert.equal(doc.contact.phone, null);
    assert.equal(doc.contact.email, null);
    assert.equal(doc.contact.mapEmbedUrl, null);
    assert.equal(doc.contact.mapLink, null);
    assert.equal(doc.social.instagramHandle, null);
    assert.equal(doc.social.instagramUrl, null);
    assert.equal(doc.social.facebookUrl, null);
  });

  it("rejects non-main key and invalid contact or social values", async () => {
    const doc = new CafeInfo({
      key: "other",
      name: "Gossip Hub",
      headline: "Good vibes",
      story: ["   "],
      contact: {
        phone: "12345",
        email: "not-an-email",
        mapEmbedUrl: "http://maps.example.com/embed",
        mapLink: "javascript:alert(1)",
      },
      social: {
        instagramHandle: "no-at-sign",
        instagramUrl: "http://instagram.com/gossiphub",
        facebookUrl: "/relative",
      },
    });

    await assert.rejects(
      () => doc.validate(),
      (err) => {
        assert.equal(err.name, "ValidationError");
        assert.ok(err.errors.key);
        assert.ok(err.errors.story);
        assert.ok(err.errors["contact.phone"]);
        assert.ok(err.errors["contact.email"]);
        assert.ok(err.errors["contact.mapEmbedUrl"]);
        assert.ok(err.errors["contact.mapLink"]);
        assert.ok(err.errors["social.instagramHandle"]);
        assert.ok(err.errors["social.instagramUrl"]);
        assert.ok(err.errors["social.facebookUrl"]);
        return true;
      }
    );
  });
});

describe("cafeController", () => {
  it("getCafeInfo returns the singleton document or 404 if missing", async (t) => {
    const sample = { key: "main", ...cafeData };
    t.mock.method(CafeInfo, "findOne", async (filter) => {
      assert.deepEqual(filter, { key: "main" });
      return sample;
    });

    const ok = await runHandler(getCafeInfo, {});
    assert.equal(ok.error, null);
    assert.equal(ok.res.statusCode, 200);
    assert.equal(ok.res.body.name, "Gossip Hub");

    t.mock.method(CafeInfo, "findOne", async () => null);
    const missing = await runHandler(getCafeInfo, {});
    assert.ok(missing.error instanceof AppError);
    assert.equal(missing.error.status, 404);
  });

  it("upsertCafeInfo creates or replaces singleton without duplicates and ignores extra fields", async (t) => {
    let callArgs = null;
    t.mock.method(CafeInfo, "findOneAndUpdate", async (filter, update, opts) => {
      callArgs = { filter, update, opts };
      return { key: "main", ...update.$set };
    });

    const { res, error } = await runHandler(upsertCafeInfo, {
      body: {
        key: "spoofed",
        extra: "ignored",
        name: "  Gossip Hub  ",
        headline: "  Fresh Headline  ",
        story: ["  First paragraph  ", "  Second paragraph  "],
        openingHours: "  Mon-Sun 11 AM - 11 PM  ",
        address: "  12 Example Road  ",
        contact: {
          phone: "+91 98765 43210",
          email: "  Hello@GossipHub.Example  ",
          mapEmbedUrl: "https://maps.google.com/embed?pb=1",
          mapLink: "https://maps.google.com/?q=1",
        },
        social: {
          instagramHandle: "  @gossip_hub  ",
          instagramUrl: "https://instagram.com/gossip_hub",
          facebookUrl: "",
        },
      },
    });

    assert.equal(error, null);
    assert.equal(res.statusCode, 200);
    assert.deepEqual(callArgs.filter, { key: "main" });
    assert.deepEqual(callArgs.update.$setOnInsert, { key: "main" });
    assert.equal(callArgs.opts.upsert, true);
    assert.equal(callArgs.opts.runValidators, true);
    assert.equal(callArgs.opts.returnDocument, "after");
    assert.deepEqual(callArgs.update.$set, {
      name: "Gossip Hub",
      tagline: null,
      headline: "Fresh Headline",
      story: ["First paragraph", "Second paragraph"],
      openingHours: "Mon-Sun 11 AM - 11 PM",
      address: "12 Example Road",
      contact: {
        phone: "9876543210",
        email: "hello@gossiphub.example",
        mapEmbedUrl: "https://maps.google.com/embed?pb=1",
        mapLink: "https://maps.google.com/?q=1",
      },
      social: {
        instagramHandle: "@gossip_hub",
        instagramUrl: "https://instagram.com/gossip_hub",
        facebookUrl: null,
      },
    });
  });

  it("upsertCafeInfo resets omitted optional fields on PUT replacement", async (t) => {
    let saved = null;
    t.mock.method(CafeInfo, "findOneAndUpdate", async (filter, update) => {
      saved = update.$set;
      return { key: "main", ...saved };
    });

    const { error } = await runHandler(upsertCafeInfo, {
      body: { name: "Gossip Hub", headline: "New Vibe" },
    });

    assert.equal(error, null);
    assert.deepEqual(saved.story, []);
    assert.equal(saved.tagline, null);
    assert.equal(saved.openingHours, null);
    assert.equal(saved.address, null);
    assert.equal(saved.contact.phone, null);
    assert.equal(saved.social.instagramHandle, null);
  });

  it("upsertCafeInfo rejects invalid bodies and fields with 400 before writing", async (t) => {
    const spy = t.mock.method(CafeInfo, "findOneAndUpdate", async () => {
      throw new Error("findOneAndUpdate should not be called");
    });

    const badBodies = [
      undefined,
      null,
      [],
      "text",
      { headline: "Missing name" },
      { name: "Gossip Hub", headline: "   " },
      { name: 123, headline: "Ok" },
      { name: "Gossip Hub", headline: "Ok", story: "not an array" },
      { name: "Gossip Hub", headline: "Ok", story: ["  "] },
      { name: "Gossip Hub", headline: "Ok", story: Array(11).fill("para") },
      { name: "Gossip Hub", headline: "Ok", contact: "bad" },
      { name: "Gossip Hub", headline: "Ok", social: [] },
      { name: "Gossip Hub", headline: "Ok", contact: { phone: "12345" } },
      { name: "Gossip Hub", headline: "Ok", contact: { email: "bad-email" } },
      { name: "Gossip Hub", headline: "Ok", contact: { mapLink: "http://example.com" } },
      { name: "Gossip Hub", headline: "Ok", social: { instagramHandle: "gossiphub" } },
      { name: "Gossip Hub", headline: "Ok", social: { instagramUrl: "ftp://example.com" } },
      { name: "Gossip Hub", headline: "Ok", openingHours: 123 },
    ];

    for (const body of badBodies) {
      const { error } = await runHandler(upsertCafeInfo, { body });
      assert.ok(error instanceof AppError, `Expected AppError for ${JSON.stringify(body)}`);
      assert.equal(error.status, 400);
    }

    assert.equal(spy.mock.callCount(), 0);
  });
});

describe("cafeRoutes HTTP middleware", () => {
  let originalJwtSecret;

  beforeEach(() => {
    originalJwtSecret = process.env.JWT_SECRET;
    process.env.JWT_SECRET = TEST_JWT_SECRET;
  });

  afterEach(() => {
    if (originalJwtSecret === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = originalJwtSecret;
  });

  it("allows public GET and restricts PUT to owner role only", async (t) => {
    t.mock.method(CafeInfo, "findOne", async () => ({ key: "main", ...cafeData }));
    t.mock.method(CafeInfo, "findOneAndUpdate", async (filter, update) => ({
      key: "main",
      ...update.$set,
    }));
    t.mock.method(Staff, "findById", async (id) => {
      if (id === OWNER_ID) return { _id: OWNER_ID, role: "owner" };
      if (id === STAFF_ID) return { _id: STAFF_ID, role: "staff" };
      return null;
    });

    const ownerToken = jwt.sign({ id: OWNER_ID, role: "staff" }, TEST_JWT_SECRET, { algorithm: "HS256" });
    const staffToken = jwt.sign({ id: STAFF_ID, role: "staff" }, TEST_JWT_SECRET, { algorithm: "HS256" });
    const customerToken = jwt.sign({ id: "cust-1", role: "customer" }, TEST_JWT_SECRET, {
      algorithm: "HS256",
    });

    const app = express();
    app.use(express.json());
    app.use("/api/cafe", cafeRoutes);
    app.use(errorHandler);

    const server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, resolve));
    const { port } = server.address();
    const baseUrl = `http://127.0.0.1:${port}/api/cafe`;

    try {
      const pub = await fetch(baseUrl);
      assert.equal(pub.status, 200);
      assert.equal((await pub.json()).name, "Gossip Hub");

      const body = JSON.stringify({ name: "Gossip Hub", headline: "Updated" });

      const unauth = await fetch(baseUrl, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body,
      });
      assert.equal(unauth.status, 401);

      const cust = await fetch(baseUrl, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${customerToken}` },
        body,
      });
      assert.equal(cust.status, 403);

      const staff = await fetch(baseUrl, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${staffToken}` },
        body,
      });
      assert.equal(staff.status, 403);

      const owner = await fetch(baseUrl, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${ownerToken}` },
        body,
      });
      assert.equal(owner.status, 200);
      assert.equal((await owner.json()).headline, "Updated");

      const badJson = await fetch(baseUrl, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${ownerToken}` },
        body: "{bad",
      });
      assert.equal(badJson.status, 400);
      assert.equal((await badJson.json()).message, "Invalid JSON");
    } finally {
      await new Promise((resolve) => server.close(resolve));
    }
  });
});
