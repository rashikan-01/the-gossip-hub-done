const jwt = require("jsonwebtoken");
const Customer = require("../models/Customer");
const Staff = require("../models/Staff");
const AppError = require("../utils/AppError");
const asyncHandler = require("../utils/asyncHandler");

function readToken(req, expectedRole) {
  const header = req.headers.authorization || "";
  if (!header.startsWith("Bearer ")) throw new AppError(401, "Please log in first");
  let payload;
  try {
    payload = jwt.verify(header.slice(7), process.env.JWT_SECRET, {
      algorithms: ["HS256"],
    });
  } catch {
    throw new AppError(401, "Session expired, please log in again");
  }
  if (payload.role !== expectedRole) throw new AppError(403, "You are not allowed to do this");
  return payload;
}

// Tokens made before a PIN / password change or reset stop working.
function checkTokenVersion(payload, account) {
  if ((payload.v || 0) !== (account.tokenVersion || 0)) {
    throw new AppError(401, "Session expired, please log in again");
  }
}

exports.requireCustomer = asyncHandler(async (req, res, next) => {
  const payload = readToken(req, "customer");
  const customer = await Customer.findById(payload.id);
  if (!customer) throw new AppError(401, "Account not found, please log in again");
  checkTokenVersion(payload, customer);
  req.customer = customer;
  next();
});

exports.requireStaff = asyncHandler(async (req, res, next) => {
  const payload = readToken(req, "staff");
  const staff = await Staff.findById(payload.id);
  if (!staff) throw new AppError(401, "Account not found, please log in again");
  checkTokenVersion(payload, staff);
  req.staff = staff;
  next();
});

// Use after requireStaff
exports.requireOwner = (req, res, next) => {
  if (!req.staff || req.staff.role !== "owner") {
    return next(new AppError(403, "Only the owner can do this"));
  }
  next();
};
