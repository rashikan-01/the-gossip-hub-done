const mongoose = require("mongoose");

// One item can have many prices, e.g. Manchurian: Dry 159 / Gravy 189
const variantSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const menuItemSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    category: { type: String, required: true, trim: true },
    foodType: { type: String, enum: ["veg", "nonveg", "both"], default: "veg" },
    description: { type: String, trim: true, maxlength: 300 },
    image: { type: String, trim: true }, // image URL (not a file, because free hosting deletes uploaded files)
    variants: {
      type: [variantSchema],
      validate: [(v) => v.length > 0, "At least one price is required"],
    },
    available: { type: Boolean, default: true }, // false = sold out
  },
  { timestamps: true }
);

menuItemSchema.index({ name: 1, category: 1 }, { unique: true });

module.exports = mongoose.model("MenuItem", menuItemSchema);
