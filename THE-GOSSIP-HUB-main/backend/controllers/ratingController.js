const Rating = require("../models/Rating");
const Order = require("../models/Order");
const AppError = require("../utils/AppError");
const asyncHandler = require("../utils/asyncHandler");

const isScore = (n) => Number.isInteger(n) && n >= 1 && n <= 5;

// POST /api/ratings
// { orderId, foodRating, musicRating, interiorRating, comment, itemRatings: [{ menuItemId, rating }] }
exports.createRating = asyncHandler(async (req, res) => {
  const order = await Order.findOne({ _id: req.body.orderId, customer: req.customer._id });
  if (!order) throw new AppError(404, "Order not found");
  if (order.status !== "paid") throw new AppError(400, "You can rate after the order is completed");

  const foodRating = Number(req.body.foodRating);
  const musicRating = Number(req.body.musicRating);
  const interiorRating = Number(req.body.interiorRating);
  if (![foodRating, musicRating, interiorRating].every(isScore)) {
    throw new AppError(400, "Food, music and interior ratings must each be 1 to 5");
  }

  // optional ratings for dishes, only dishes from this order
  const inOrder = new Set(order.items.map((i) => String(i.menuItem)));
  const seen = new Set();
  const itemRatings = [];
  for (const r of req.body.itemRatings || []) {
    const id = String(r.menuItemId);
    if (!inOrder.has(id)) throw new AppError(400, "You can only rate items from this order");
    if (!isScore(Number(r.rating))) throw new AppError(400, "Item ratings must be 1 to 5");
    if (seen.has(id)) continue;
    seen.add(id);
    itemRatings.push({ menuItem: id, rating: Number(r.rating) });
  }

  try {
    const rating = await Rating.create({
      customer: req.customer._id,
      order: order._id,
      foodRating,
      musicRating,
      interiorRating,
      comment: req.body.comment ? String(req.body.comment).trim().slice(0, 500) : undefined,
      itemRatings,
    });
    res.status(201).json(rating);
  } catch (err) {
    if (err.code === 11000) throw new AppError(409, "You already rated this order");
    throw err;
  }
});

// GET /api/ratings?page=1&limit=20   (staff)
exports.listRatings = asyncHandler(async (req, res) => {
  const limit = Math.min(Number(req.query.limit) || 20, 100);
  const page = Math.max(Number(req.query.page) || 1, 1);
  const ratings = await Rating.find()
    .populate("customer", "name")
    .populate("itemRatings.menuItem", "name")
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit);
  res.json(ratings);
});
