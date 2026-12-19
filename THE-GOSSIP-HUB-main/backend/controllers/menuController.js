const MenuItem = require("../models/MenuItem");
const AppError = require("../utils/AppError");
const asyncHandler = require("../utils/asyncHandler");
const pick = require("../utils/pick");

const FIELDS = ["name", "category", "foodType", "description", "image", "variants", "available"];

// GET /api/menu?category=Burgers&available=true&foodType=veg
exports.getItems = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.category) filter.category = String(req.query.category);
  if (req.query.foodType) filter.foodType = String(req.query.foodType);
  if (req.query.available) filter.available = req.query.available === "true";
  const items = await MenuItem.find(filter).sort({ category: 1, name: 1 });
  res.json(items);
});

// GET /api/menu/categories
exports.getCategories = asyncHandler(async (req, res) => {
  res.json(await MenuItem.distinct("category"));
});

// GET /api/menu/:id
exports.getItem = asyncHandler(async (req, res) => {
  const item = await MenuItem.findById(req.params.id);
  if (!item) throw new AppError(404, "Item not found");
  res.json(item);
});

// POST /api/menu   (staff)
exports.createItem = asyncHandler(async (req, res) => {
  const item = await MenuItem.create(pick(req.body, FIELDS));
  res.status(201).json(item);
});

// PUT /api/menu/:id   (staff)
exports.updateItem = asyncHandler(async (req, res) => {
  const item = await MenuItem.findByIdAndUpdate(req.params.id, pick(req.body, FIELDS), {
    returnDocument: "after",
    runValidators: true,
  });
  if (!item) throw new AppError(404, "Item not found");
  res.json(item);
});

// PATCH /api/menu/:id/availability   { available: true | false }   (staff)
exports.setAvailability = asyncHandler(async (req, res) => {
  if (typeof req.body.available !== "boolean") {
    throw new AppError(400, "available must be true or false");
  }
  const item = await MenuItem.findByIdAndUpdate(
    req.params.id,
    { available: req.body.available },
    { returnDocument: "after" }
  );
  if (!item) throw new AppError(404, "Item not found");
  res.json(item);
});

// DELETE /api/menu/:id   (staff)
exports.deleteItem = asyncHandler(async (req, res) => {
  const item = await MenuItem.findByIdAndDelete(req.params.id);
  if (!item) throw new AppError(404, "Item not found");
  res.json({ message: "Item deleted" });
});
