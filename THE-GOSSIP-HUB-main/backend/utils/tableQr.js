const crypto = require("crypto");
const AppError = require("./AppError");
const { MAX_TABLES } = require("../config/constants");

const MIN_SECRET_LENGTH = 32;

// Returns "" when TABLE_QR_SECRET is unset; rejects blank or weak secrets.
function getSecret() {
  const secret = process.env.TABLE_QR_SECRET;
  if (secret === undefined) return "";
  if (typeof secret !== "string" || secret.trim().length < MIN_SECRET_LENGTH) {
    throw new AppError(
      500,
      `TABLE_QR_SECRET must be at least ${MIN_SECRET_LENGTH} characters`
    );
  }
  return secret;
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

function signTable(tableStr, secret) {
  return crypto.createHmac("sha256", secret).update(tableStr).digest("base64url");
}

function makeTableToken(tableNumber) {
  const secret = getSecret();
  if (!secret) {
    throw new AppError(500, "TABLE_QR_SECRET is not configured");
  }
  const tableStr = String(parseTableNumber(tableNumber));
  return `${tableStr}.${signTable(tableStr, secret)}`;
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
  // Rejects "07", "+7", " 7 ", "7.0", etc.
  if (!/^[1-9]\d*$/.test(tablePart) || !providedSig) {
    throw new AppError(400, "Invalid table QR code");
  }

  const expectedSig = signTable(tablePart, secret);
  const providedBuf = Buffer.from(providedSig, "utf8");
  const expectedBuf = Buffer.from(expectedSig, "utf8");

  // Constant-time compare avoids leaking timing clues about the signature.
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

// Uses a signed tableToken when TABLE_QR_SECRET is set, or falls back to tableNumber.
function resolveTable({ tableToken, tableNumber } = {}) {
  const secret = getSecret();
  if (!secret) {
    return parseTableNumber(tableNumber);
  }

  const verifiedTable = verifyTableToken(tableToken, secret);

  if (tableNumber !== undefined && tableNumber !== null && tableNumber !== "") {
    if (parseTableNumber(tableNumber) !== verifiedTable) {
      throw new AppError(400, "Table number does not match the scanned QR code");
    }
  }

  return verifiedTable;
}

module.exports = { makeTableToken, resolveTable };
