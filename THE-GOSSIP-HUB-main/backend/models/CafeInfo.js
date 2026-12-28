const mongoose = require("mongoose");
const { isValidPhone } = require("../utils/phone");
const {
  MAX_URL_LENGTH,
  isValidHttpsUrl,
  isValidEmail,
  isValidInstagramHandle,
} = require("../utils/cafeValidators");

const nullableString = (maxlength) => ({
  type: String,
  trim: true,
  default: null,
  maxlength,
});

const nullableHttpsUrl = {
  type: String,
  trim: true,
  default: null,
  maxlength: MAX_URL_LENGTH,
  validate: [(v) => v === null || isValidHttpsUrl(v), "Enter a valid HTTPS URL"],
};

const contactSchema = new mongoose.Schema(
  {
    phone: {
      type: String,
      trim: true,
      default: null,
      validate: [(v) => v === null || isValidPhone(v), "Enter a valid 10 digit mobile number"],
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      default: null,
      maxlength: 254,
      validate: [(v) => v === null || isValidEmail(v), "Enter a valid email address"],
    },
    mapEmbedUrl: nullableHttpsUrl,
    mapLink: nullableHttpsUrl,
  },
  { _id: false }
);

const socialSchema = new mongoose.Schema(
  {
    instagramHandle: {
      type: String,
      trim: true,
      default: null,
      validate: [
        (v) => v === null || isValidInstagramHandle(v),
        "Instagram handle must start with @ and use 1 to 30 letters, numbers, dots, or underscores",
      ],
    },
    instagramUrl: nullableHttpsUrl,
    facebookUrl: nullableHttpsUrl,
  },
  { _id: false }
);

const cafeInfoSchema = new mongoose.Schema(
  {
    // Single fixed key guarantees only one cafe document can exist.
    key: {
      type: String,
      required: true,
      unique: true,
      immutable: true,
      enum: ["main"],
      default: "main",
    },
    name: { type: String, required: true, trim: true, maxlength: 100 },
    tagline: nullableString(200),
    headline: { type: String, required: true, trim: true, maxlength: 160 },
    story: {
      type: [String],
      default: [],
      validate: [
        (arr) =>
          arr.length <= 10 &&
          arr.every((p) => typeof p === "string" && p.trim().length > 0 && p.trim().length <= 1000),
        "story can have at most 10 non-empty paragraphs (up to 1000 characters each)",
      ],
    },
    // Informational only; not used to block orders.
    openingHours: nullableString(160),
    address: nullableString(300),
    contact: { type: contactSchema, default: () => ({}) },
    social: { type: socialSchema, default: () => ({}) },
  },
  { timestamps: true }
);

module.exports = mongoose.model("CafeInfo", cafeInfoSchema);
