const jwt = require("jsonwebtoken");

module.exports = function signToken(id, role, expiresIn) {
  return jwt.sign({ id, role }, process.env.JWT_SECRET, {
    algorithm: "HS256",
    expiresIn,
  });
};
