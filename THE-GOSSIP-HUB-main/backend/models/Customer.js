const mongoose = require("mongoose");
const { LOYALTY_SLOTS } = require("../config/constants");

const customerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 60 },
    phone: {
      type: String,
      required: true,
      unique: true,
      match: [/^[6-9]\d{9}$/, "Enter a valid 10 digit mobile number"],
    },
    pinHash: { type: String, required: true, select: false },
    failedAttempts: { type: Number, default: 0 },
    lockUntil: { type: Date },
    pinIsTemporary: { type: Boolean, default: false }, // set by a staff reset
    tokenVersion: { type: Number, default: 0 }, // +1 logs out every session

    favourites: [{ type: mongoose.Schema.Types.ObjectId, ref: "MenuItem" }],

    // Loyalty pass
    stamps: { type: Number, default: 0, min: 0, max: LOYALTY_SLOTS },
    rewardsAvailable: { type: Number, default: 0, min: 0 },
    lastStampDate: { type: String }, // "YYYY-MM-DD", max one stamp per day
  },
  {
    timestamps: true,
    toJSON: {
      transform: (doc, ret) => {
        delete ret.pinHash;
        delete ret.failedAttempts;
        delete ret.lockUntil;
        delete ret.tokenVersion;
        delete ret.__v;
        return ret;
      },
    },
  }
);

module.exports = mongoose.model("Customer", customerSchema);
