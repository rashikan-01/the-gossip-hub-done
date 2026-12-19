const AppError = require("../utils/AppError");

module.exports = (err, req, res, next) => {
  if (err instanceof AppError) {
    return res.status(err.status).json({ message: err.message });
  }
  if (err.name === "ValidationError") {
    const msg = Object.values(err.errors).map((e) => e.message).join(", ");
    return res.status(400).json({ message: msg });
  }
  if (err.name === "CastError") {
    return res.status(400).json({ message: "Invalid id or value" });
  }
  if (err.code === 11000) {
    return res.status(409).json({ message: "This already exists" });
  }
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ message: "Invalid JSON" });
  }
  console.error(err);
  res.status(500).json({ message: "Something went wrong on the server" });
};
