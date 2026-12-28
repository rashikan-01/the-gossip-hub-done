const bcrypt = require("bcryptjs");
const Customer = require("../models/Customer");
const Staff = require("../models/Staff");
const AppError = require("../utils/AppError");
const asyncHandler = require("../utils/asyncHandler");
const signToken = require("../utils/token");
const { normalizePhone } = require("../utils/phone");
const { makeTemporaryPin, makeTemporaryPassword, checkNewPassword } = require("../utils/credentials");

const publicStaff = (s) => ({
  id: s._id,
  username: s.username,
  role: s.role,
  passwordIsTemporary: Boolean(s.passwordIsTemporary),
  createdAt: s.createdAt,
});

/* ---------------- ANY STAFF ---------------- */

// PATCH /api/staff/password   { currentPassword, newPassword }   -> change my own password
exports.changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body || {};
  const me = await Staff.findById(req.staff._id).select("+passwordHash");
  // 400, not 401: the session is fine, only the typed password is wrong
  if (!me || !(await bcrypt.compare(String(currentPassword || ""), me.passwordHash))) {
    throw new AppError(400, "Your current password is wrong");
  }
  checkNewPassword(newPassword);
  if (newPassword === currentPassword) throw new AppError(400, "Choose a password different from the current one");

  const staff = await Staff.findByIdAndUpdate(
    me._id,
    {
      $set: { passwordHash: await bcrypt.hash(newPassword, 12), passwordIsTemporary: false },
      $inc: { tokenVersion: 1 }, // logs out every other session
    },
    { returnDocument: "after" }
  );
  if (!staff) throw new AppError(404, "Staff account not found");
  res.json({ token: signToken(staff._id, "staff", "12h", staff.tokenVersion), staff: publicStaff(staff) });
});

// POST /api/staff/customers/reset-pin   { phone }   -> temporary PIN, shown only once
exports.resetCustomerPin = asyncHandler(async (req, res) => {
  const temporaryPin = makeTemporaryPin();
  const customer = await Customer.findOneAndUpdate(
    { phone: normalizePhone(req.body && req.body.phone) },
    {
      $set: { pinHash: await bcrypt.hash(temporaryPin, 10), pinIsTemporary: true, failedAttempts: 0 },
      $unset: { lockUntil: 1 },
      $inc: { tokenVersion: 1 },
    },
    { returnDocument: "after" }
  );
  if (!customer) throw new AppError(404, "Customer not found");
  res.json({ name: customer.name, phone: customer.phone, temporaryPin });
});

/* ---------------- OWNER ---------------- */

// GET /api/staff
exports.listStaff = asyncHandler(async (req, res) => {
  const list = await Staff.find().sort({ role: 1, username: 1 });
  res.json(list.map(publicStaff));
});

// POST /api/staff   { username }   -> new "staff" account with a temporary password, shown only once
exports.createStaff = asyncHandler(async (req, res) => {
  const username = String((req.body && req.body.username) || "").trim().toLowerCase();
  if (!/^[a-z0-9._-]{3,30}$/.test(username)) {
    throw new AppError(400, "Username must be 3 to 30 letters, numbers, dots, dashes or underscores");
  }
  if (await Staff.exists({ username })) throw new AppError(409, "This username is already taken");

  const temporaryPassword = makeTemporaryPassword();
  const staff = await Staff.create({
    username,
    passwordHash: await bcrypt.hash(temporaryPassword, 12),
    passwordIsTemporary: true,
    role: "staff", // owners are only created with the create-owner script
  });
  res.status(201).json({ staff: publicStaff(staff), temporaryPassword });
});

// POST /api/staff/:id/reset-password
exports.resetStaffPassword = asyncHandler(async (req, res) => {
  const temporaryPassword = makeTemporaryPassword();
  const staff = await Staff.findOneAndUpdate(
    { _id: req.params.id, role: "staff" },
    {
      $set: { passwordHash: await bcrypt.hash(temporaryPassword, 12), passwordIsTemporary: true },
      $inc: { tokenVersion: 1 },
    },
    { returnDocument: "after" }
  );
  if (!staff) throw new AppError(404, "Staff account not found");
  res.json({ staff: publicStaff(staff), temporaryPassword });
});

// DELETE /api/staff/:id   -> access ends immediately; owner accounts can't be removed here
exports.deleteStaff = asyncHandler(async (req, res) => {
  const staff = await Staff.findOneAndDelete({ _id: req.params.id, role: "staff" });
  if (!staff) throw new AppError(404, "Staff account not found");
  res.json({ message: "Staff account removed" });
});
