const { describe, it, beforeEach, afterEach } = require("node:test");
const assert = require("node:assert/strict");
const http = require("node:http");
const express = require("express");
const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");

const AppError = require("../utils/AppError");
const GameScore = require("../models/GameScore");
const Customer = require("../models/Customer");
const errorHandler = require("../middleware/errorHandler");
const gameRoutes = require("../routes/gameRoutes");
const { submitScore, getLeaderboard, getMyScore } = require("../controllers/gameController");
const {
  GAME_DURATION_MS,
  GAME_SPAWN_INTERVAL_MS,
  MAX_GAME_SCORE,
} = require("../config/constants");

const TEST_JWT_SECRET = "test-jwt-secret-key-at-least-32-chars";
const CUST_ID = new mongoose.Types.ObjectId().toString();
const OTHER_CUST_ID = new mongoose.Types.ObjectId().toString();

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

describe("GameScore model validation and indexes", () => {
  it("derives MAX_GAME_SCORE from game duration and spawn interval", () => {
    assert.equal(GAME_DURATION_MS, 30000);
    assert.equal(GAME_SPAWN_INTERVAL_MS, 650);
    assert.equal(MAX_GAME_SCORE, 47);
  });

  it("accepts valid scores at boundaries and trims nickname", async () => {
    const low = new GameScore({ customer: CUST_ID, nickname: "  Asha  ", bestScore: 0 });
    await low.validate();
    assert.equal(low.nickname, "Asha");

    const high = new GameScore({ customer: CUST_ID, nickname: "BeanPro", bestScore: MAX_GAME_SCORE });
    await high.validate();
    assert.equal(high.bestScore, MAX_GAME_SCORE);
  });

  it("rejects invalid nickname, negative, fractional, and implausible scores", async () => {
    const invalid = new GameScore({ customer: CUST_ID, nickname: "A", bestScore: -1 });
    await assert.rejects(
      () => invalid.validate(),
      (err) => err.name === "ValidationError" && Boolean(err.errors.nickname && err.errors.bestScore)
    );

    const tooLong = new GameScore({ customer: CUST_ID, nickname: "N".repeat(25), bestScore: 10 });
    await assert.rejects(() => tooLong.validate(), (err) => Boolean(err.errors.nickname));

    const fractional = new GameScore({ customer: CUST_ID, nickname: "Player", bestScore: 12.5 });
    await assert.rejects(() => fractional.validate(), (err) => Boolean(err.errors.bestScore));

    const tooHigh = new GameScore({
      customer: CUST_ID,
      nickname: "Player",
      bestScore: MAX_GAME_SCORE + 1,
    });
    await assert.rejects(() => tooHigh.validate(), (err) => Boolean(err.errors.bestScore));
  });

  it("enforces unique customer index and deterministic leaderboard index", () => {
    assert.equal(GameScore.schema.path("customer").options.unique, true);
    const indexes = GameScore.schema.indexes();
    assert.ok(
      indexes.some(
        ([spec]) => spec.bestScore === -1 && spec.updatedAt === 1 && spec._id === 1
      )
    );
  });
});

describe("gameController", () => {
  const customer = { _id: CUST_ID, phone: "9876543210" };

  it("submitScore creates the first score for authenticated customer and hides customer info", async (t) => {
    let createdDoc = null;
    t.mock.method(GameScore, "findOneAndUpdate", async () => null);
    t.mock.method(GameScore, "findOne", async () => null);
    t.mock.method(GameScore, "create", async (doc) => {
      createdDoc = doc;
      return { ...doc, updatedAt: new Date("2026-12-28T10:00:00Z") };
    });

    const { res, error } = await runHandler(submitScore, {
      customer,
      body: { nickname: "  BeanKing  ", score: 25, customer: OTHER_CUST_ID },
    });

    assert.equal(error, null);
    assert.equal(res.statusCode, 201);
    assert.deepEqual(createdDoc, { customer: CUST_ID, nickname: "BeanKing", bestScore: 25 });
    assert.equal(res.body.nickname, "BeanKing");
    assert.equal(res.body.bestScore, 25);
    assert.equal(res.body.isNewBest, true);
    assert.equal("customer" in res.body, false);
    assert.equal("phone" in res.body, false);
  });

  it("submitScore atomically updates personal best when score is higher", async (t) => {
    let queryUsed = null;
    t.mock.method(GameScore, "findOneAndUpdate", async (query, update, opts) => {
      queryUsed = { query, update, opts };
      return {
        customer: CUST_ID,
        nickname: update.$set.nickname,
        bestScore: update.$set.bestScore,
        updatedAt: new Date("2026-12-28T10:05:00Z"),
      };
    });

    const { res, error } = await runHandler(submitScore, {
      customer,
      body: { nickname: "CafeAce", score: 40 },
    });

    assert.equal(error, null);
    assert.equal(res.statusCode, 200);
    assert.deepEqual(queryUsed.query, { customer: CUST_ID, bestScore: { $lt: 40 } });
    assert.deepEqual(queryUsed.update, { $set: { bestScore: 40, nickname: "CafeAce" } });
    assert.equal(queryUsed.opts.returnDocument, "after");
    assert.equal(res.body.bestScore, 40);
    assert.equal(res.body.isNewBest, true);
  });

  it("submitScore never replaces a higher score with a lower or equal score", async (t) => {
    t.mock.method(GameScore, "findOneAndUpdate", async () => null);
    t.mock.method(GameScore, "findOne", async () => ({
      customer: CUST_ID,
      nickname: "CafeAce",
      bestScore: 40,
      updatedAt: new Date("2026-12-28T10:05:00Z"),
    }));
    const createSpy = t.mock.method(GameScore, "create", async () => {
      throw new Error("create should not be called");
    });

    const { res, error } = await runHandler(submitScore, {
      customer,
      body: { nickname: "NewNick", score: 20 },
    });

    assert.equal(error, null);
    assert.equal(res.statusCode, 200);
    assert.equal(res.body.bestScore, 40);
    assert.equal(res.body.nickname, "CafeAce");
    assert.equal(res.body.isNewBest, false);
    assert.equal(createSpy.mock.callCount(), 0);
  });

  it("submitScore handles concurrent first-time 11000 race without losing the higher score", async (t) => {
    let updateCalls = 0;
    t.mock.method(GameScore, "findOneAndUpdate", async (query, update) => {
      updateCalls++;
      // First attempt misses (doc doesn't exist yet); retry after 11000 promotes 30 -> 42.
      if (updateCalls === 2) {
        assert.deepEqual(query, { customer: CUST_ID, bestScore: { $lt: 42 } });
        return {
          customer: CUST_ID,
          nickname: update.$set.nickname,
          bestScore: 42,
          updatedAt: new Date("2026-12-28T10:06:00Z"),
        };
      }
      return null;
    });
    t.mock.method(GameScore, "findOne", async () => null);
    t.mock.method(GameScore, "create", async () => {
      const err = new Error("duplicate key");
      err.code = 11000;
      throw err;
    });

    const promoted = await runHandler(submitScore, {
      customer,
      body: { nickname: "Racer", score: 42 },
    });
    assert.equal(promoted.error, null);
    assert.equal(promoted.res.statusCode, 200);
    assert.equal(promoted.res.body.bestScore, 42);
    assert.equal(promoted.res.body.isNewBest, true);

    // Second race where the other submission won with a higher score.
    t.mock.method(GameScore, "findOneAndUpdate", async () => null);
    t.mock.method(GameScore, "findOne", async () => ({
      customer: CUST_ID,
      nickname: "Winner",
      bestScore: 45,
      updatedAt: new Date("2026-12-28T10:06:00Z"),
    }));
    const lower = await runHandler(submitScore, {
      customer,
      body: { nickname: "Slower", score: 18 },
    });
    assert.equal(lower.error, null);
    assert.equal(lower.res.statusCode, 200);
    assert.equal(lower.res.body.bestScore, 45);
    assert.equal(lower.res.body.isNewBest, false);
  });

  it("submitScore rejects invalid bodies, nicknames, and scores with 400", async (t) => {
    const spy = t.mock.method(GameScore, "findOneAndUpdate", async () => {
      throw new Error("DB should not be called");
    });

    const badBodies = [
      undefined,
      null,
      [],
      "bad",
      { nickname: "A", score: 10 },
      { nickname: "   ", score: 10 },
      { nickname: "N".repeat(25), score: 10 },
      { nickname: 123, score: 10 },
      { nickname: "Asha", score: -1 },
      { nickname: "Asha", score: MAX_GAME_SCORE + 1 },
      { nickname: "Asha", score: 10.5 },
      { nickname: "Asha", score: "10" },
      { nickname: "Asha", score: true },
      { nickname: "Asha", score: NaN },
    ];

    for (const body of badBodies) {
      const { error } = await runHandler(submitScore, { customer, body });
      assert.ok(error instanceof AppError, `Expected AppError for ${JSON.stringify(body)}`);
      assert.equal(error.status, 400);
    }
    assert.equal(spy.mock.callCount(), 0);
  });

  it("getLeaderboard returns top 10 deterministically with rank, nickname, and bestScore only", async (t) => {
    const state = {};
    t.mock.method(GameScore, "find", () => ({
      select(fields) {
        state.select = fields;
        return this;
      },
      sort(spec) {
        state.sort = spec;
        return this;
      },
      limit: async (n) => {
        state.limit = n;
        return [
          { _id: "1", customer: CUST_ID, phone: "9876543210", nickname: "First", bestScore: 45 },
          { _id: "2", customer: OTHER_CUST_ID, phone: "9111111111", nickname: "Second", bestScore: 45 },
          { _id: "3", nickname: "Third", bestScore: 30 },
        ];
      },
    }));

    const { res, error } = await runHandler(getLeaderboard, {});
    assert.equal(error, null);
    assert.equal(res.statusCode, 200);
    assert.equal(state.select, "nickname bestScore -_id");
    assert.deepEqual(state.sort, { bestScore: -1, updatedAt: 1, _id: 1 });
    assert.equal(state.limit, 10);
    assert.deepEqual(res.body, [
      { rank: 1, nickname: "First", bestScore: 45 },
      { rank: 2, nickname: "Second", bestScore: 45 },
      { rank: 3, nickname: "Third", bestScore: 30 },
    ]);
  });

  it("getMyScore returns personal best or 404 if not played yet", async (t) => {
    t.mock.method(GameScore, "findOne", async (filter) => {
      assert.deepEqual(filter, { customer: CUST_ID });
      return {
        customer: CUST_ID,
        nickname: "Asha",
        bestScore: 33,
        updatedAt: new Date("2026-12-28T10:00:00Z"),
      };
    });

    const ok = await runHandler(getMyScore, { customer });
    assert.equal(ok.error, null);
    assert.equal(ok.res.statusCode, 200);
    assert.equal(ok.res.body.bestScore, 33);
    assert.equal("customer" in ok.res.body, false);

    t.mock.method(GameScore, "findOne", async () => null);
    const missing = await runHandler(getMyScore, { customer });
    assert.ok(missing.error instanceof AppError);
    assert.equal(missing.error.status, 404);
  });
});

describe("gameRoutes HTTP middleware", () => {
  let originalJwtSecret;

  beforeEach(() => {
    originalJwtSecret = process.env.JWT_SECRET;
    process.env.JWT_SECRET = TEST_JWT_SECRET;
  });

  afterEach(() => {
    if (originalJwtSecret === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = originalJwtSecret;
  });

  it("keeps leaderboard public, enforces customer auth, and rate limits POST /api/game/score", async (t) => {
    t.mock.method(Customer, "findById", async (id) =>
      id === CUST_ID ? { _id: CUST_ID, phone: "9876543210" } : null
    );
    t.mock.method(GameScore, "find", () => ({
      select() {
        return this;
      },
      sort() {
        return this;
      },
      limit: async () => [{ nickname: "Asha", bestScore: 41 }],
    }));
    t.mock.method(GameScore, "findOneAndUpdate", async (query, update) => ({
      nickname: update.$set.nickname,
      bestScore: update.$set.bestScore,
      updatedAt: new Date("2026-12-28T10:00:00Z"),
    }));

    const customerToken = jwt.sign({ id: CUST_ID, role: "customer" }, TEST_JWT_SECRET, {
      algorithm: "HS256",
    });
    const staffToken = jwt.sign({ id: OTHER_CUST_ID, role: "staff" }, TEST_JWT_SECRET, {
      algorithm: "HS256",
    });

    const app = express();
    app.use(express.json());
    app.use("/api/game", gameRoutes);
    app.use(errorHandler);

    const server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, resolve));
    const { port } = server.address();
    const baseUrl = `http://127.0.0.1:${port}/api/game`;

    try {
      const board = await fetch(`${baseUrl}/leaderboard`);
      assert.equal(board.status, 200);
      assert.deepEqual(await board.json(), [{ rank: 1, nickname: "Asha", bestScore: 41 }]);

      const unauthMine = await fetch(`${baseUrl}/mine`);
      assert.equal(unauthMine.status, 401);

      const unauthScore = await fetch(`${baseUrl}/score`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nickname: "Asha", score: 10 }),
      });
      assert.equal(unauthScore.status, 401);

      const staffScore = await fetch(`${baseUrl}/score`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${staffToken}` },
        body: JSON.stringify({ nickname: "Asha", score: 10 }),
      });
      assert.equal(staffScore.status, 403);

      const headers = {
        "Content-Type": "application/json",
        Authorization: `Bearer ${customerToken}`,
      };
      for (let i = 0; i < 10; i++) {
        const res = await fetch(`${baseUrl}/score`, {
          method: "POST",
          headers,
          body: JSON.stringify({ nickname: "Asha", score: 10 + i }),
        });
        assert.equal(res.status, 200);
      }

      const limited = await fetch(`${baseUrl}/score`, {
        method: "POST",
        headers,
        body: JSON.stringify({ nickname: "Asha", score: 25 }),
      });
      assert.equal(limited.status, 429);
      assert.match((await limited.json()).message, /Too many score submissions/);
    } finally {
      await new Promise((resolve) => server.close(resolve));
    }
  });
});
