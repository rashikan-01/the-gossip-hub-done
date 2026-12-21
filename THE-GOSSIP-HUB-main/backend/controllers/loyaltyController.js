const Customer = require("../models/Customer");
const AppError = require("../utils/AppError");
const asyncHandler = require("../utils/asyncHandler");
const { normalizePhone } = require("../utils/phone");
const { LOYALTY_SLOTS } = require("../config/constants");

const summary = (c) => ({
  name: c.name,
  phone: c.phone,
  slots: LOYALTY_SLOTS,
  stamps: c.stamps,
  rewardsAvailable: c.rewardsAvailable,
});

// GET /api/loyalty/me   (customer)
exports.myPass = asyncHandler(async (req, res) => {
  res.json(summary(req.customer));
});

// GET /api/loyalty/customer/:phone   (staff)
exports.checkCustomer = asyncHandler(async (req, res) => {
  const customer = await Customer.findOne({ phone: normalizePhone(req.params.phone) });
  if (!customer) throw new AppError(404, "Customer not found");
  res.json(summary(customer));
});

// POST /api/loyalty/redeem   { phone }   (staff) -> gives the reward at the counter
exports.redeem = asyncHandler(async (req, res) => {
  const customer = await Customer.findOneAndUpdate(
    { phone: normalizePhone(req.body.phone), rewardsAvailable: { $gt: 0 } },
    { $inc: { rewardsAvailable: -1 } },
    { returnDocument: "after" }
  );
  if (!customer) throw new AppError(400, "No reward available for this customer");
  res.json({ message: "Reward redeemed", ...summary(customer) });
});
