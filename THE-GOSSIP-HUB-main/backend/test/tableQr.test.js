const { describe, it, beforeEach, afterEach } = require("node:test");
const assert = require("node:assert/strict");
const crypto = require("node:crypto");

const AppError = require("../utils/AppError");
const { MAX_TABLES } = require("../config/constants");
const { makeTableToken, resolveTable } = require("../utils/tableQr");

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

describe("tableQr utility", () => {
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

  describe("makeTableToken", () => {
    it("generates a deterministic signed token in '<tableNumber>.<sig>' format", () => {
      process.env.TABLE_QR_SECRET = TEST_SECRET;

      const token1 = makeTableToken(7);
      const token2 = makeTableToken("7");

      assert.equal(token1, token2);
      const parts = token1.split(".");
      assert.equal(parts.length, 2);
      assert.equal(parts[0], "7");
      assert.match(parts[1], /^[A-Za-z0-9_-]+$/);
    });

    it("accepts a 32-character secret", () => {
      process.env.TABLE_QR_SECRET = "a".repeat(32);
      assert.equal(makeTableToken(3).split(".")[0], "3");
    });

    it("throws 500 when TABLE_QR_SECRET is missing", () => {
      delete process.env.TABLE_QR_SECRET;
      assertAppError(() => makeTableToken(1), 500, /not configured/);
    });

    it("throws 500 when TABLE_QR_SECRET is blank or shorter than 32 characters", () => {
      for (const badSecret of ["", "   ", " ".repeat(40), "short", "a".repeat(31), `   ${"a".repeat(30)}`]) {
        process.env.TABLE_QR_SECRET = badSecret;
        assertAppError(() => makeTableToken(1), 500, /at least 32 characters/);
      }
    });

    it("rejects out-of-range and invalid table numbers", () => {
      process.env.TABLE_QR_SECRET = TEST_SECRET;

      for (const bad of [0, -1, MAX_TABLES + 1, 1.5, NaN, Infinity, "", " ", "abc", null, undefined, true, [5]]) {
        assertAppError(() => makeTableToken(bad), 400, /Table number/);
      }
    });

    it("accepts boundary values 1 and MAX_TABLES", () => {
      process.env.TABLE_QR_SECRET = TEST_SECRET;

      assert.equal(makeTableToken(1).split(".")[0], "1");
      assert.equal(makeTableToken(MAX_TABLES).split(".")[0], String(MAX_TABLES));
    });
  });

  describe("resolveTable when QR ordering is enabled", () => {
    beforeEach(() => {
      process.env.TABLE_QR_SECRET = TEST_SECRET;
    });

    it("resolves a valid token to its table number", () => {
      const token = makeTableToken(12);
      assert.equal(resolveTable({ tableToken: token }), 12);
    });

    it("allows a matching tableNumber alongside a valid token", () => {
      const token = makeTableToken(5);
      assert.equal(resolveTable({ tableToken: token, tableNumber: 5 }), 5);
      assert.equal(resolveTable({ tableToken: token, tableNumber: "5" }), 5);
    });

    it("rejects a mismatched tableNumber alongside a valid token", () => {
      const token = makeTableToken(5);
      assertAppError(() => resolveTable({ tableToken: token, tableNumber: 6 }), 400, /does not match/);
    });

    it("rejects a missing or empty token even if tableNumber is provided", () => {
      assertAppError(() => resolveTable({ tableNumber: 5 }), 400, /QR code/);
      assertAppError(() => resolveTable({ tableToken: "", tableNumber: 5 }), 400, /QR code/);
      assertAppError(() => resolveTable(), 400, /QR code/);
    });

    it("rejects a token whose table number was modified", () => {
      const token = makeTableToken(4);
      const [, sig] = token.split(".");
      assertAppError(() => resolveTable({ tableToken: `9.${sig}` }), 400, /Invalid table QR code/);
    });

    it("rejects a token whose signature was tampered with", () => {
      const token = makeTableToken(4);
      const [table, sig] = token.split(".");
      const flipped = sig[0] === "A" ? `B${sig.slice(1)}` : `A${sig.slice(1)}`;
      assertAppError(() => resolveTable({ tableToken: `${table}.${flipped}` }), 400, /Invalid table QR code/);
    });

    it("rejects a token signed with a different secret", () => {
      const foreignSig = crypto
        .createHmac("sha256", "wrong-secret")
        .update("4")
        .digest("base64url");
      assertAppError(() => resolveTable({ tableToken: `4.${foreignSig}` }), 400, /Invalid table QR code/);
    });

    it("rejects malformed tokens", () => {
      const valid = makeTableToken(7);
      const [, sig] = valid.split(".");
      const leadingZeroSig = crypto
        .createHmac("sha256", TEST_SECRET)
        .update("07")
        .digest("base64url");

      const malformed = [
        "7",
        "7.",
        ".abc",
        `${valid}.extra`,
        "abc.def",
        `07.${sig}`,
        `07.${leadingZeroSig}`,
        `+7.${sig}`,
        ` 7.${sig}`,
        `7.0.${sig}`,
        `${valid} `,
        12345,
        { token: valid },
        [valid],
      ];

      for (const badToken of malformed) {
        assertAppError(() => resolveTable({ tableToken: badToken }), 400);
      }
    });

    it("rejects a validly signed token for an out-of-range table", () => {
      const tooHigh = String(MAX_TABLES + 1);
      const tooHighSig = crypto
        .createHmac("sha256", TEST_SECRET)
        .update(tooHigh)
        .digest("base64url");
      assertAppError(
        () => resolveTable({ tableToken: `${tooHigh}.${tooHighSig}` }),
        400,
        /Table number/
      );

      const zeroSig = crypto
        .createHmac("sha256", TEST_SECRET)
        .update("0")
        .digest("base64url");
      assertAppError(() => resolveTable({ tableToken: `0.${zeroSig}` }), 400);
    });
  });

  describe("resolveTable when QR ordering is disabled or misconfigured", () => {
    it("preserves existing tableNumber behavior when TABLE_QR_SECRET is absent", () => {
      delete process.env.TABLE_QR_SECRET;

      assert.equal(resolveTable({ tableNumber: 1 }), 1);
      assert.equal(resolveTable({ tableNumber: 7 }), 7);
      assert.equal(resolveTable({ tableNumber: "12" }), 12);
      assert.equal(resolveTable({ tableNumber: MAX_TABLES }), MAX_TABLES);
    });

    it("ignores tableToken and validates tableNumber when TABLE_QR_SECRET is absent", () => {
      delete process.env.TABLE_QR_SECRET;

      assert.equal(resolveTable({ tableToken: "anything", tableNumber: 8 }), 8);
      assertAppError(() => resolveTable({ tableToken: "anything" }), 400, /Table number/);
    });

    it("rejects invalid and out-of-range tableNumber values when TABLE_QR_SECRET is absent", () => {
      delete process.env.TABLE_QR_SECRET;

      for (const bad of [0, -2, MAX_TABLES + 1, 2.5, "", " ", "abc", null, undefined, true, [3]]) {
        assertAppError(() => resolveTable({ tableNumber: bad }), 400, /Table number/);
      }
    });

    it("throws 500 instead of falling back when TABLE_QR_SECRET is blank or weak", () => {
      for (const badSecret of ["", "   ", " ".repeat(40), "short", "a".repeat(31), `   ${"a".repeat(30)}`]) {
        process.env.TABLE_QR_SECRET = badSecret;
        assertAppError(() => resolveTable({ tableNumber: 5 }), 500, /at least 32 characters/);
      }
    });
  });
});
