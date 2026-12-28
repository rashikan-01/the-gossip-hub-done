const { describe, it, before, after, afterEach, mock } = require("node:test");
const assert = require("node:assert/strict");
const http = require("node:http");
const express = require("express");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

process.env.JWT_SECRET = process.env.JWT_SECRET || "test-jwt-secret-key-at-least-32-chars";
const Staff = require("../models/Staff");
const Customer = require("../models/Customer");
const GameScore = require("../models/GameScore");
const signToken = require("../utils/token");
const errorHandler = require("../middleware/errorHandler");
const { makeTemporaryPin, makeTemporaryPassword, checkNewPassword } = require("../utils/credentials");

const ID = new mongoose.Types.ObjectId();
let server, base;

before(async () => {
  const app = express();
  app.use(express.json());
  app.use("/api/auth", require("../routes/authRoutes"));
  app.use("/api/staff", require("../routes/staffRoutes"));
  app.use("/api/game", require("../routes/gameRoutes"));
  app.use(errorHandler);
  server = http.createServer(app);
  await new Promise((r) => server.listen(0, r));
  base = `http://127.0.0.1:${server.address().port}/api`;
});
after(() => server.close());
afterEach(() => mock.restoreAll());

/** findById result that works both awaited directly and with .select() */
const doc = (d) => Object.assign(Promise.resolve(d), { select: async () => d });
const asStaff = (role, tokenVersion = 0, extra = {}) =>
  mock.method(Staff, "findById", () => doc({ _id: ID, username: "sam", role, tokenVersion, ...extra }));
async function call(method, path, { token, body } = {}) {
  const res = await fetch(base + path, {
    method,
    headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: res.status, body: await res.json() };
}

describe("temporary credentials", () => {
  it("have the documented shape", () => {
    for (let i = 0; i < 50; i++) {
      assert.match(makeTemporaryPin(), /^\d{6}$/);
      assert.match(makeTemporaryPassword(), /^[a-z2-9]{4}-[a-z2-9]{4}-[a-z2-9]{4}$/);
    }
  });
  it("rejects short and over-long passwords", () => {
    assert.throws(() => checkNewPassword("short"), /at least 8/);
    assert.throws(() => checkNewPassword("x".repeat(73)), /too long/);
    assert.throws(() => checkNewPassword({ length: 10 }), /at least 8/);
    checkNewPassword("long enough");
  });
});

describe("token versions", () => {
  it("rejects tokens from before a reset and accepts current ones", async () => {
    mock.method(Customer, "findById", () => doc({ _id: ID, tokenVersion: 2 }));
    assert.equal((await call("GET", "/auth/me", { token: signToken(ID, "customer", "1h", 1) })).status, 401);
    assert.equal((await call("GET", "/auth/me", { token: signToken(ID, "customer", "1h", 2) })).status, 200);
  });
  it("keeps accounts and tokens from before this feature working", async () => {
    mock.method(Customer, "findById", () => doc({ _id: ID }));
    assert.equal((await call("GET", "/auth/me", { token: signToken(ID, "customer", "1h") })).status, 200);
  });
});

describe("permissions", () => {
  it("keeps staff management owner-only", async () => {
    asStaff("staff");
    const token = signToken(ID, "staff", "1h");
    for (const [m, p] of [["GET", "/staff"], ["POST", "/staff"], ["POST", `/staff/${ID}/reset-password`], ["DELETE", `/staff/${ID}`]]) {
      assert.equal((await call(m, p, { token })).status, 403, `${m} ${p}`);
      assert.equal((await call(m, p)).status, 401, `${m} ${p} without a token`);
    }
  });
  it("keeps moderation and PIN resets away from customers", async () => {
    const token = signToken(ID, "customer", "1h");
    for (const [m, p] of [["GET", "/game/scores"], ["DELETE", `/game/scores/${ID}`], ["PATCH", `/game/scores/${ID}/reset-nickname`], ["POST", "/staff/customers/reset-pin"]]) {
      assert.equal((await call(m, p, { token })).status, 403, `${m} ${p}`);
    }
  });
  it("only ever targets role staff when deleting or resetting", async () => {
    asStaff("owner");
    const del = mock.method(Staff, "findOneAndDelete", async () => null);
    const upd = mock.method(Staff, "findOneAndUpdate", async () => null);
    const token = signToken(ID, "staff", "1h");
    assert.equal((await call("DELETE", `/staff/${ID}`, { token })).status, 404);
    assert.equal((await call("POST", `/staff/${ID}/reset-password`, { token })).status, 404);
    assert.equal(del.mock.calls[0].arguments[0].role, "staff");
    assert.equal(upd.mock.calls[0].arguments[0].role, "staff");
  });
});

describe("creating staff", () => {
  it("ignores a requested role and rejects bad usernames", async () => {
    asStaff("owner");
    mock.method(Staff, "exists", async () => null);
    const create = mock.method(Staff, "create", async (d) => ({ _id: ID, ...d }));
    const token = signToken(ID, "staff", "1h");
    const res = await call("POST", "/staff", { token, body: { username: " Riya ", role: "owner" } });
    assert.equal(res.status, 201);
    assert.deepEqual([res.body.staff.username, res.body.staff.role], ["riya", "staff"]);
    assert.equal(res.body.staff.passwordHash, undefined);
    assert.ok(await bcrypt.compare(res.body.temporaryPassword, create.mock.calls[0].arguments[0].passwordHash));
    assert.equal((await call("POST", "/staff", { token, body: { username: "a b" } })).status, 400);
  });
});

describe("changing your own PIN or password", () => {
  it("answers 400 (not 401) for a wrong current PIN and saves nothing", async () => {
    const pinHash = await bcrypt.hash("1357", 4);
    mock.method(Customer, "findById", () => doc({ _id: ID, pinHash }));
    const save = mock.method(Customer, "findByIdAndUpdate", async () => null);
    const token = signToken(ID, "customer", "1h");
    assert.equal((await call("PATCH", "/auth/pin", { token, body: { currentPin: "0000", newPin: "2468" } })).status, 400);
    assert.equal((await call("PATCH", "/auth/pin", { token, body: { currentPin: "1357", newPin: "12" } })).status, 400);
    assert.equal(save.mock.callCount(), 0);
  });
  it("answers 400 for a wrong current password", async () => {
    asStaff("staff", 0, { passwordHash: await bcrypt.hash("password1", 4) });
    const token = signToken(ID, "staff", "1h");
    const res = await call("PATCH", "/staff/password", { token, body: { currentPassword: "nope", newPassword: "password2" } });
    assert.equal(res.status, 400);
  });
});

describe("leaderboard moderation", () => {
  it("returns 404 for a score that is already gone", async () => {
    asStaff("staff");
    mock.method(GameScore, "findByIdAndDelete", async () => null);
    assert.equal((await call("DELETE", `/game/scores/${ID}`, { token: signToken(ID, "staff", "1h") })).status, 404);
  });
});
