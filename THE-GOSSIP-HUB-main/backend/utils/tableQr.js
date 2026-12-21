const crypto = require("crypto");
const AppError = require("./AppError");
const { MAX_TABLES } = require("../config/constants");

// Returns TABLE_QR_SECRET if configured (non-empty), otherwise an empty string.
// Read at call time so env changes work without restarting or clearing require cache.
function getSecret() {
  const secret = process.env.TABLE_QR_SECRET;
  return typeof secret === "string" && secret.trim().length > 0 ? secret : "";
}

function parseTableNumber(value) {
  if (typeof value !== "number" && typeof value !== "string") {
    throw new AppError(400, `Table number must be between 1 and ${MAX_TABLES}`);
  }
  if (typeof value === "string" && value.trim() === "") {
    throw new AppError(400, `Table number must be between 1 and ${MAX_TABLES}`);
  }
  const table = Number(value);
  if (!Number.isInteger(table) || table < 1 || table > MAX_TABLES) {
    throw new AppError(400, `Table number must be between 1 and ${MAX_TABLES}`);
  }
  return table;
}

// Creates an HMAC-SHA256 signature (URL-safe base64url, no + / or = padding).
function signTable(tableStr, secret) {
  return crypto.createHmac("sha256", secret).update(tableStr).digest("base64url");
}

// Generates a signed QR token in the format "<tableNumber>.<signature>".
function makeTableToken(tableNumber) {
  const secret = getSecret();
  if (!secret) {
    throw new AppError(500, "TABLE_QR_SECRET is not configured");
  }
  const table = parseTableNumber(tableNumber);
  const tableStr = String(table);
  const signature = signTable(tableStr, secret);
  return `${tableStr}.${signature}`;
}

function verifyTableToken(token, secret) {
  if (typeof token !== "string" || token.length === 0) {
    throw new AppError(400, "Please scan the table QR code to place a dine-in order");
  }

  const parts = token.split(".");
  if (parts.length !== 2) {
    throw new AppError(400, "Invalid table QR code");
  }

  const [tablePart, providedSig] = parts;
  // Require canonical positive integer digits (rejects "07", "+7", " 7 ", "7.0", etc.)
  if (!/^[1-9]\d*$/.test(tablePart) || !providedSig) {
    throw new AppError(400, "Invalid table QR code");
  }

  const expectedSig = signTable(tablePart, secret);
  const providedBuf = Buffer.from(providedSig, "utf8");
  const expectedBuf = Buffer.from(expectedSig, "utf8");

  // Constant-time comparison prevents leaking signature clues via timing differences.
  if (
    providedBuf.length !== expectedBuf.length ||
    !crypto.timingSafeEqual(providedBuf, expectedBuf)
  ) {
    throw new AppError(400, "Invalid table QR code");
  }

  const table = Number(tablePart);
  if (!Number.isInteger(table) || table < 1 || table > MAX_TABLES) {
    throw new AppError(400, `Table number must be between 1 and ${MAX_TABLES}`);
  }

  return table;
}

// Resolves and validates the dine-in table number.
// - When TABLE_QR_SECRET is set: requires a valid signed tableToken.
// - When TABLE_QR_SECRET is not set: falls back to the existing tableNumber check.
function resolveTable({ tableToken, tableNumber } = {}) {
  const secret = getSecret();

  if (!secret) {
    return parseTableNumber(tableNumber);
  }

  const verifiedTable = verifyTableToken(tableToken, secret);

  // If the client also sent tableNumber alongside the token, make sure it matches.
  if (tableNumber !== undefined && tableNumber !== null && tableNumber !== "") {
    const providedTable = parseTableNumber(tableNumber);
    if (providedTable !== verifiedTable) {
      throw new AppError(400, "Table number does not match the scanned QR code");
    }
  }

  return verifiedTable;
}

module.exports = { makeTableToken, resolveTable };
