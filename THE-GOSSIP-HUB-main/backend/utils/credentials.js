const crypto = require("crypto");
const AppError = require("./AppError");

// No 0/O, 1/l/I: these get read aloud or copied by hand.
const ALPHABET = "abcdefghjkmnpqrstuvwxyz23456789";

const isValidPin = (pin) => typeof pin === "string" && /^\d{4,6}$/.test(pin);

const makeTemporaryPin = () => String(crypto.randomInt(0, 1000000)).padStart(6, "0");

function makeTemporaryPassword() {
  const chars = Array.from({ length: 12 }, () => ALPHABET[crypto.randomInt(ALPHABET.length)]).join("");
  return chars.match(/.{4}/g).join("-");
}

function checkNewPassword(password) {
  if (typeof password !== "string" || password.length < 8) {
    throw new AppError(400, "New password must be at least 8 characters");
  }
  // bcrypt ignores everything after 72 bytes
  if (Buffer.byteLength(password, "utf8") > 72) throw new AppError(400, "New password is too long");
}

module.exports = { isValidPin, makeTemporaryPin, makeTemporaryPassword, checkNewPassword };
