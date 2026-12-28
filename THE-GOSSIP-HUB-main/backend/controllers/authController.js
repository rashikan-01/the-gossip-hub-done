const bcrypt = require("bcryptjs");
const Customer = require("../models/Customer");
const Staff = require("../models/Staff");
const AppError = require("../utils/AppError");
const asyncHandler = require("../utils/asyncHandler");
const signToken = require("../utils/token");
const { normalizePhone, isValidPhone } = require("../utils/phone");
const { isValidPin } = require("../utils/credentials");
const { FAILED_LOGIN_LIMIT, LOCK_MINUTES } = require("../config/constants");

// POST /api/auth/register   { name, phone, pin }
exports.register = asyncHandler(async (req, res) => {
  const name = String(req.body.name || "").trim();
  const phone = normalizePhone(req.body.phone);
  const pin = String(req.body.pin || "");

  if (name.length < 2 || name.length > 60) throw new AppError(400, "Enter your name");
  if (!isValidPhone(phone)) throw new AppError(400, "Enter a valid 10 digit mobile number");
  if (!/^\d{4,6}$/.test(pin)) throw new AppError(400, "PIN must be 4 to 6 digits");

  if (await Customer.exists({ phone })) {
    throw new AppError(409, "This number is already registered, please log in");
  }

  const pinHash = await bcrypt.hash(pin, 10);
  const customer = await Customer.create({ name, phone, pinHash });
  res.status(201).json({ token: signToken(customer._id, "customer", "30d"), customer });
});

// POST /api/auth/login   { phone, pin }
exports.login = asyncHandler(async (req, res) => {
  const phone = normalizePhone(req.body.phone);
  const pin = String(req.body.pin || "");
  const wrong = new AppError(401, "Wrong phone number or PIN");

  const customer = await Customer.findOne({ phone }).select("+pinHash");
  if (!customer) throw wrong;

  if (customer.lockUntil && customer.lockUntil > Date.now()) {
    throw new AppError(429, "Too many wrong attempts, please try again after some time");
  }

  const ok = await bcrypt.compare(pin, customer.pinHash);
  if (!ok) {
    const attempts = customer.failedAttempts + 1;
    if (attempts >= FAILED_LOGIN_LIMIT) {
      await Customer.updateOne(
        { _id: customer._id },
        { $set: { failedAttempts: 0, lockUntil: new Date(Date.now() + LOCK_MINUTES * 60 * 1000) } }
      );
    } else {
      await Customer.updateOne({ _id: customer._id }, { $set: { failedAttempts: attempts } });
    }
    throw wrong;
  }

  await Customer.updateOne(
    { _id: customer._id },
    { $set: { failedAttempts: 0 }, $unset: { lockUntil: 1 } }
  );
  res.json({ token: signToken(customer._id, "customer", "30d", customer.tokenVersion), customer });
});

// GET /api/auth/me
exports.me = asyncHandler(async (req, res) => {
  res.json(req.customer);
});

// PATCH /api/auth/pin   { currentPin, newPin }
exports.changePin = asyncHandler(async (req, res) => {
  const currentPin = String((req.body && req.body.currentPin) || "");
  const newPin = String((req.body && req.body.newPin) || "");
  const me = await Customer.findById(req.customer._id).select("+pinHash");
  // 400, not 401: the session is fine, only the typed PIN is wrong
  if (!me || !(await bcrypt.compare(currentPin, me.pinHash))) {
    throw new AppError(400, "Your current PIN is wrong");
  }
  if (!isValidPin(newPin)) throw new AppError(400, "PIN must be 4 to 6 digits");
  if (newPin === currentPin) throw new AppError(400, "Choose a PIN different from the current one");

  const customer = await Customer.findByIdAndUpdate(
    me._id,
    {
      $set: { pinHash: await bcrypt.hash(newPin, 10), pinIsTemporary: false },
      $inc: { tokenVersion: 1 }, // logs out every other session
    },
    { returnDocument: "after" }
  );
  if (!customer) throw new AppError(404, "Account not found");
  res.json({ token: signToken(customer._id, "customer", "30d", customer.tokenVersion), customer });
});

// POST /api/staff/login   { username, password }
exports.staffLogin = asyncHandler(async (req, res) => {
  const username = String(req.body.username || "").trim().toLowerCase();
  const password = String(req.body.password || "");

  const staff = await Staff.findOne({ username }).select("+passwordHash");
  const ok = staff && (await bcrypt.compare(password, staff.passwordHash));
  if (!ok) throw new AppError(401, "Wrong username or password");

  res.json({
    token: signToken(staff._id, "staff", "12h", staff.tokenVersion),
    staff: { id: staff._id, username: staff.username, role: staff.role, passwordIsTemporary: Boolean(staff.passwordIsTemporary) },
  });
});
