const mongoose = require("mongoose");

const inquirySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 60 },
    phone: {
      type: String,
      required: true,
      match: [/^[6-9]\d{9}$/, "Enter a valid 10 digit mobile number"],
    },
    message: { type: String, required: true, trim: true, minlength: 5, maxlength: 1000 },
    status: { type: String, enum: ["new", "resolved"], default: "new", index: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Inquiry", inquirySchema);
