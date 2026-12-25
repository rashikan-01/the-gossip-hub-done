const Inquiry = require("../models/Inquiry");
const AppError = require("../utils/AppError");
const asyncHandler = require("../utils/asyncHandler");
const { normalizePhone, isValidPhone } = require("../utils/phone");

const STATUSES = ["new", "resolved"];

function requireObjectBody(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new AppError(400, "Request body must be a valid JSON object");
  }
}

// POST /api/contact   { name, phone, message }   (public)
exports.createInquiry = asyncHandler(async (req, res) => {
  requireObjectBody(req.body);

  if (typeof req.body.name !== "string") {
    throw new AppError(400, "Enter a valid name");
  }
  const name = req.body.name.trim();
  if (name.length < 2 || name.length > 60) {
    throw new AppError(400, "Name must be between 2 and 60 characters");
  }

  const phone = normalizePhone(req.body.phone);
  if (!isValidPhone(phone)) {
    throw new AppError(400, "Enter a valid 10 digit mobile number");
  }

  if (typeof req.body.message !== "string") {
    throw new AppError(400, "Enter a valid message");
  }
  const message = req.body.message.trim();
  if (message.length < 5 || message.length > 1000) {
    throw new AppError(400, "Message must be between 5 and 1000 characters");
  }

  const inquiry = await Inquiry.create({ name, phone, message });
  res.status(201).json(inquiry);
});

// GET /api/contact?status=new&page=1&limit=20   (staff)
exports.listInquiries = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.status) {
    if (!STATUSES.includes(req.query.status)) {
      throw new AppError(400, "status must be new or resolved");
    }
    filter.status = req.query.status;
  }

  const limit = Math.min(Math.max(Math.floor(Number(req.query.limit)) || 20, 1), 100);
  const page = Math.max(Math.floor(Number(req.query.page)) || 1, 1);

  const inquiries = await Inquiry.find(filter)
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit);
  res.json(inquiries);
});

// PATCH /api/contact/:id/status   { status: "new" | "resolved" }   (staff)
exports.updateInquiryStatus = asyncHandler(async (req, res) => {
  requireObjectBody(req.body);
  const { status } = req.body;
  if (!STATUSES.includes(status)) {
    throw new AppError(400, "status must be new or resolved");
  }

  const inquiry = await Inquiry.findByIdAndUpdate(
    req.params.id,
    { status },
    { returnDocument: "after", runValidators: true }
  );
  if (!inquiry) throw new AppError(404, "Inquiry not found");
  res.json(inquiry);
});
