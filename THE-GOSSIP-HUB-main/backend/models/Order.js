const mongoose = require("mongoose");
const { MAX_HOSTEL_NAME_LENGTH } = require("../config/constants");

// Name and price are copied into the order, so old orders don't change if the menu changes later
const orderItemSchema = new mongoose.Schema({
  menuItem: { type: mongoose.Schema.Types.ObjectId, ref: "MenuItem", required: true },
  name: { type: String, required: true },
  variantLabel: { type: String, required: true },
  price: { type: Number, required: true },
  quantity: { type: Number, required: true, min: 1 },
  note: { type: String, default: "", maxlength: 200 }, // customisation: "no onion", "extra spicy"
});

const orderSchema = new mongoose.Schema(
  {
    customer: { type: mongoose.Schema.Types.ObjectId, ref: "Customer", required: true, index: true },
    orderType: { type: String, enum: ["dinein", "preorder", "delivery"], required: true },
    tableNumber: { type: Number }, // dinein
    pickupTime: { type: Date }, // preorder
    hostelName: {
      type: String,
      trim: true,
      maxlength: MAX_HOSTEL_NAME_LENGTH,
      required: function () {
        return this.orderType === "delivery";
      },
    }, // delivery
    deliveryPhone: {
      type: String,
      trim: true,
      match: [/^[6-9]\d{9}$/, "Enter a valid 10 digit mobile number"],
      required: function () {
        return this.orderType === "delivery";
      },
    }, // delivery
    items: { type: [orderItemSchema], validate: [(v) => v.length > 0, "Order has no items"] },
    note: { type: String, default: "", maxlength: 300 },
    total: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: ["placed", "preparing", "served", "paid", "cancelled"],
      default: "placed",
      index: true,
    },
    paymentMethod: { type: String, enum: ["counter", "upi"], default: "counter" },
    stampGiven: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Order", orderSchema);
