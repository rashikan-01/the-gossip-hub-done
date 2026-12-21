const mongoose = require("mongoose");

// Cafe owner / staff who log in to manage the cafe
const staffSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ["owner", "staff"], default: "staff" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Staff", staffSchema);
