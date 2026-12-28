const mongoose = require("mongoose");

// Cafe owner / staff who log in to manage the cafe
const staffSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ["owner", "staff"], default: "staff" },
    passwordIsTemporary: { type: Boolean, default: false }, // true until a new staff member changes it
    tokenVersion: { type: Number, default: 0 }, // +1 logs out every session
  },
  { timestamps: true }
);

module.exports = mongoose.model("Staff", staffSchema);
