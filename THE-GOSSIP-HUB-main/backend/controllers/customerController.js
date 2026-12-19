const Customer = require("../models/Customer");
const MenuItem = require("../models/MenuItem");
const AppError = require("../utils/AppError");
const asyncHandler = require("../utils/asyncHandler");

// GET /api/customers/me/favourites
exports.getFavourites = asyncHandler(async (req, res) => {
  const customer = await Customer.findById(req.customer._id).populate("favourites");
  res.json(customer.favourites);
});

// POST /api/customers/me/favourites/:menuItemId
exports.addFavourite = asyncHandler(async (req, res) => {
  const exists = await MenuItem.exists({ _id: req.params.menuItemId });
  if (!exists) throw new AppError(404, "Item not found");
  await Customer.updateOne(
    { _id: req.customer._id },
    { $addToSet: { favourites: req.params.menuItemId } }
  );
  res.json({ message: "Added to favourites" });
});

// DELETE /api/customers/me/favourites/:menuItemId
exports.removeFavourite = asyncHandler(async (req, res) => {
  await Customer.updateOne(
    { _id: req.customer._id },
    { $pull: { favourites: req.params.menuItemId } }
  );
  res.json({ message: "Removed from favourites" });
});
