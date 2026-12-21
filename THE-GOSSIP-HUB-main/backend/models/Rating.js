const mongoose = require("mongoose");

const score = { type: Number, required: true, min: 1, max: 5 };

const ratingSchema = new mongoose.Schema(
  {
    customer: { type: mongoose.Schema.Types.ObjectId, ref: "Customer", required: true },
    order: { type: mongoose.Schema.Types.ObjectId, ref: "Order", required: true },
    // rated separately so the owner can see what customers liked more
    foodRating: score,
    musicRating: score,
    interiorRating: score,
    comment: { type: String, trim: true, maxlength: 500 },
    // optional: rate individual dishes from the order
    itemRatings: [
      {
        _id: false,
        menuItem: { type: mongoose.Schema.Types.ObjectId, ref: "MenuItem", required: true },
        rating: score,
      },
    ],
  },
  { timestamps: true }
);

ratingSchema.index({ order: 1 }, { unique: true }); // one rating per order

module.exports = mongoose.model("Rating", ratingSchema);
