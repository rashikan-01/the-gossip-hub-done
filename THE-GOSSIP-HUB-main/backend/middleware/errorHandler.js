const AppError = require("../utils/AppError");

module.exports = (err, req, res, next) => {
  if (err instanceof AppError) {
    return res.status(err.status).json({ message: err.message });
  }
  if (err.name === "MulterError") {
    const messages = {
      LIMIT_FILE_SIZE: "Each image must be 5 MB or smaller",
      LIMIT_FILE_COUNT: "You can upload up to 10 images at a time",
      LIMIT_UNEXPECTED_FILE: 'Use the field name "images" and send up to 10 images',
    };
    return res.status(400).json({ message: messages[err.code] || `Upload problem: ${err.message}` });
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
