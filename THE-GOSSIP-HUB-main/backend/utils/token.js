const jwt = require("jsonwebtoken");

// `version` must match the account's tokenVersion: raising that number logs out old sessions.
module.exports = function signToken(id, role, expiresIn, version = 0) {
  return jwt.sign({ id, role, v: version }, process.env.JWT_SECRET, {
    algorithm: "HS256",
    expiresIn,
  });
};
