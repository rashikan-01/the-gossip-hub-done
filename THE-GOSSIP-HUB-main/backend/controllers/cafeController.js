const CafeInfo = require("../models/CafeInfo");
const AppError = require("../utils/AppError");
const asyncHandler = require("../utils/asyncHandler");
const { normalizePhone, isValidPhone } = require("../utils/phone");
const {
  isValidHttpsUrl,
  isValidEmail,
  isValidInstagramHandle,
} = require("../utils/cafeValidators");

const CAFE_KEY = "main";

function isPlainObject(value) {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function cleanRequiredString(value, field, maxLen) {
  if (typeof value !== "string") {
    throw new AppError(400, `${field} must be a non-empty string`);
  }
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > maxLen) {
    throw new AppError(400, `${field} must be between 1 and ${maxLen} characters`);
  }
  return trimmed;
}

function cleanNullableString(value, field, maxLen) {
  if (value === undefined || value === null) return null;
  if (typeof value !== "string") {
    throw new AppError(400, `${field} must be a string or null`);
  }
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (trimmed.length > maxLen) {
    throw new AppError(400, `${field} must be at most ${maxLen} characters`);
  }
  return trimmed;
}

function cleanStory(value) {
  if (value === undefined || value === null) return [];
  if (!Array.isArray(value)) {
    throw new AppError(400, "story must be an array of strings");
  }
  if (value.length > 10) {
    throw new AppError(400, "story can have at most 10 paragraphs");
  }
  return value.map((item) => {
    if (typeof item !== "string") {
      throw new AppError(400, "Each story paragraph must be a non-empty string");
    }
    const trimmed = item.trim();
    if (!trimmed || trimmed.length > 1000) {
      throw new AppError(400, "Each story paragraph must be between 1 and 1000 characters");
    }
    return trimmed;
  });
}

function cleanNullablePhone(value) {
  if (value === undefined || value === null) return null;
  if (typeof value !== "string") {
    throw new AppError(400, "Enter a valid 10 digit mobile number");
  }
  if (!value.trim()) return null;
  const phone = normalizePhone(value);
  if (!isValidPhone(phone)) {
    throw new AppError(400, "Enter a valid 10 digit mobile number");
  }
  return phone;
}

function cleanNullableEmail(value) {
  const email = cleanNullableString(value, "contact.email", 254);
  if (email === null) return null;
  if (!isValidEmail(email)) {
    throw new AppError(400, "Enter a valid email address");
  }
  return email.toLowerCase();
}

function cleanNullableUrl(value, field) {
  const url = cleanNullableString(value, field, 2048);
  if (url === null) return null;
  if (!isValidHttpsUrl(url)) {
    throw new AppError(400, `${field} must be a valid HTTPS URL`);
  }
  return url;
}

function cleanNullableHandle(value) {
  const handle = cleanNullableString(value, "social.instagramHandle", 31);
  if (handle === null) return null;
  if (!isValidInstagramHandle(handle)) {
    throw new AppError(
      400,
      "social.instagramHandle must start with @ and use 1 to 30 letters, numbers, dots, or underscores"
    );
  }
  return handle;
}

function validateCafePayload(body) {
  if (!isPlainObject(body)) {
    throw new AppError(400, "Request body must be a valid JSON object");
  }

  if (body.contact !== undefined && body.contact !== null && !isPlainObject(body.contact)) {
    throw new AppError(400, "contact must be an object or null");
  }
  if (body.social !== undefined && body.social !== null && !isPlainObject(body.social)) {
    throw new AppError(400, "social must be an object or null");
  }

  const contact = body.contact || {};
  const social = body.social || {};

  return {
    name: cleanRequiredString(body.name, "name", 100),
    tagline: cleanNullableString(body.tagline, "tagline", 200),
    headline: cleanRequiredString(body.headline, "headline", 160),
    story: cleanStory(body.story),
    openingHours: cleanNullableString(body.openingHours, "openingHours", 160),
    address: cleanNullableString(body.address, "address", 300),
    contact: {
      phone: cleanNullablePhone(contact.phone),
      email: cleanNullableEmail(contact.email),
      mapEmbedUrl: cleanNullableUrl(contact.mapEmbedUrl, "contact.mapEmbedUrl"),
      mapLink: cleanNullableUrl(contact.mapLink, "contact.mapLink"),
    },
    social: {
      instagramHandle: cleanNullableHandle(social.instagramHandle),
      instagramUrl: cleanNullableUrl(social.instagramUrl, "social.instagramUrl"),
      facebookUrl: cleanNullableUrl(social.facebookUrl, "social.facebookUrl"),
    },
  };
}

// GET /api/cafe   (public)
exports.getCafeInfo = asyncHandler(async (req, res) => {
  const cafe = await CafeInfo.findOne({ key: CAFE_KEY });
  if (!cafe) throw new AppError(404, "Cafe information not found");
  res.json(cafe);
});

// PUT /api/cafe   (owner only — creates or replaces the singleton document)
exports.upsertCafeInfo = asyncHandler(async (req, res) => {
  const data = validateCafePayload(req.body);
  const cafe = await CafeInfo.findOneAndUpdate(
    { key: CAFE_KEY },
    { $set: data, $setOnInsert: { key: CAFE_KEY } },
    { returnDocument: "after", upsert: true, runValidators: true, setDefaultsOnInsert: true }
  );
  res.json(cafe);
});
