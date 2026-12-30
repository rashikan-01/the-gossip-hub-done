const Order = require("../models/Order");
const MenuItem = require("../models/MenuItem");
const Rating = require("../models/Rating");
const AppError = require("../utils/AppError");
const asyncHandler = require("../utils/asyncHandler");
const { buildOrderItems, parseOrderDetails } = require("../utils/orderHelpers");
const { awardStamp } = require("../services/loyaltyService");
const { istDayRange } = require("../utils/dates");
const { MAX_OPEN_ORDERS_PER_CUSTOMER } = require("../config/constants");

const PAYMENT_METHODS = ["counter", "upi"];
const STATUSES = ["placed", "preparing", "served", "paid", "cancelled"];

// Which status can move to which
const NEXT_STATUS = {
  placed: ["preparing", "cancelled"],
  preparing: ["served", "cancelled"],
  served: ["paid"],
  paid: [],
  cancelled: [],
};

const cleanNote = (v) => (v ? String(v).trim().slice(0, 300) : "");

async function checkNotTooManyOpenOrders(customerId) {
  const open = await Order.countDocuments({
    customer: customerId,
    status: { $in: ["placed", "preparing"] },
  });
  if (open >= MAX_OPEN_ORDERS_PER_CUSTOMER) {
    throw new AppError(429, "You already have many open orders, please wait for them to finish");
  }
}

async function findMyOrder(req) {
  const order = await Order.findOne({ _id: req.params.id, customer: req.customer._id });
  if (!order) throw new AppError(404, "Order not found");
  return order;
}

const LOCKED_MSG = "The kitchen has already started this order, so it can't be changed now";

/* ---------------- CUSTOMER ---------------- */

// POST /api/orders
// { orderType: "dinein", tableNumber: 7, items: [{ menuItemId, variantLabel, quantity, note }], note, paymentMethod }
// { orderType: "preorder", pickupTime: "2026-12-18T13:30:00+05:30", items: [...] }
// { orderType: "delivery", hostelName: "Block A", items: [...] }
exports.createOrder = asyncHandler(async (req, res) => {
  const details = parseOrderDetails(req.body, req.customer);
  const paymentMethod = req.body.paymentMethod || "counter";
  if (!PAYMENT_METHODS.includes(paymentMethod)) {
    throw new AppError(400, "paymentMethod must be counter or upi");
  }
  await checkNotTooManyOpenOrders(req.customer._id);
  const { items, total } = await buildOrderItems(req.body.items);

  const order = await Order.create({
    customer: req.customer._id,
    ...details,
    items,
    total,
    paymentMethod,
    note: cleanNote(req.body.note),
  });
  res.status(201).json(order);
});

// GET /api/orders/mine   (each order also has rated: true/false, so the site offers a rating only once)
exports.getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ customer: req.customer._id }).sort({ createdAt: -1 }).limit(50);
  const ratedIds = await Rating.distinct("order", { order: { $in: orders.map((o) => o._id) } });
  const rated = new Set(ratedIds.map(String));
  res.json(orders.map((o) => ({ ...o.toJSON(), rated: rated.has(String(o._id)) })));
});

// GET /api/orders/mine/:id
exports.getMyOrder = asyncHandler(async (req, res) => {
  res.json(await findMyOrder(req));
});

// POST /api/orders/mine/:id/items   { items: [...] }   -> add more items (only while status is "placed")
exports.addItems = asyncHandler(async (req, res) => {
  await findMyOrder(req);
  const { items, total } = await buildOrderItems(req.body.items);
  const order = await Order.findOneAndUpdate(
    { _id: req.params.id, customer: req.customer._id, status: "placed" },
    { $push: { items: { $each: items } }, $inc: { total } },
    { returnDocument: "after" }
  );
  if (!order) throw new AppError(400, LOCKED_MSG);
  res.json(order);
});

// PUT /api/orders/mine/:id/items   { items: [...], note }   -> replace the whole list (only while "placed")
exports.replaceItems = asyncHandler(async (req, res) => {
  await findMyOrder(req);
  const { items, total } = await buildOrderItems(req.body.items);
  const set = { items, total };
  if (req.body.note !== undefined) set.note = cleanNote(req.body.note);
  const order = await Order.findOneAndUpdate(
    { _id: req.params.id, customer: req.customer._id, status: "placed" },
    { $set: set },
    { returnDocument: "after" }
  );
  if (!order) throw new AppError(400, LOCKED_MSG);
  res.json(order);
});

// PATCH /api/orders/mine/:id/cancel
exports.cancelMyOrder = asyncHandler(async (req, res) => {
  await findMyOrder(req);
  const order = await Order.findOneAndUpdate(
    { _id: req.params.id, customer: req.customer._id, status: "placed" },
    { $set: { status: "cancelled" } },
    { returnDocument: "after" }
  );
  if (!order) throw new AppError(400, LOCKED_MSG);
  res.json(order);
});

// POST /api/orders/mine/:id/reorder   { orderType, tableNumber | pickupTime | hostelName }
// One tap reorder: copies the items of a past order with today's prices.
exports.reorder = asyncHandler(async (req, res) => {
  const past = await findMyOrder(req);
  const details = parseOrderDetails(req.body, req.customer);
  await checkNotTooManyOpenOrders(req.customer._id);

  const menu = await MenuItem.find({ _id: { $in: past.items.map((i) => i.menuItem) } });
  const byId = new Map(menu.map((m) => [String(m._id), m]));

  const keep = [];
  const skipped = [];
  for (const it of past.items) {
    const m = byId.get(String(it.menuItem));
    if (m && m.available && m.variants.some((v) => v.label === it.variantLabel)) {
      keep.push({
        menuItemId: it.menuItem,
        variantLabel: it.variantLabel,
        quantity: it.quantity,
        note: it.note,
      });
    } else {
      skipped.push(it.name);
    }
  }
  if (keep.length === 0) throw new AppError(400, "None of these items are available right now");

  const { items, total } = await buildOrderItems(keep);
  const order = await Order.create({
    customer: req.customer._id,
    ...details,
    items,
    total,
    paymentMethod: past.paymentMethod,
  });
  res.status(201).json({ order, skipped }); // skipped = items that were sold out or removed
});

/* ---------------- STAFF ---------------- */

// GET /api/orders?status=placed,preparing&orderType=preorder&date=2026-12-17&limit=100
exports.listOrders = asyncHandler(async (req, res) => {
  const filter = {};

  if (req.query.status) {
    const list = String(req.query.status).split(",");
    if (list.some((s) => !STATUSES.includes(s))) throw new AppError(400, "Invalid status");
    filter.status = { $in: list };
  }
  if (req.query.orderType) {
    if (!["dinein", "preorder", "delivery"].includes(req.query.orderType)) {
      throw new AppError(400, "Invalid orderType");
    }
    filter.orderType = req.query.orderType;
  }
  if (req.query.date) {
    const range = istDayRange(String(req.query.date));
    if (!range) throw new AppError(400, "date must look like 2026-12-17");
    filter.createdAt = { $gte: range.start, $lt: range.end };
  }

  const limit = Math.min(Number(req.query.limit) || 100, 200);
  const sort = req.query.orderType === "preorder" ? { pickupTime: 1 } : { createdAt: -1 };

  const orders = await Order.find(filter)
    .populate("customer", "name phone")
    .sort(sort)
    .limit(limit);
  res.json(orders);
});

// PATCH /api/orders/:id/status   { status: "preparing", paymentMethod? }
exports.updateStatus = asyncHandler(async (req, res) => {
  const { status, paymentMethod } = req.body;
  if (!STATUSES.includes(status)) throw new AppError(400, "Invalid status");

  const order = await Order.findById(req.params.id);
  if (!order) throw new AppError(404, "Order not found");

  if (!NEXT_STATUS[order.status].includes(status)) {
    throw new AppError(400, `Can't move an order from ${order.status} to ${status}`);
  }

  const set = { status };
  if (paymentMethod !== undefined) {
    if (!PAYMENT_METHODS.includes(paymentMethod)) {
      throw new AppError(400, "paymentMethod must be counter or upi");
    }
    set.paymentMethod = paymentMethod;
  }

  // only updates if nobody changed the status in between
  const updated = await Order.findOneAndUpdate(
    { _id: order._id, status: order.status },
    { $set: set },
    { returnDocument: "after" }
  );
  if (!updated) throw new AppError(409, "This order was just updated, please refresh");

  const loyalty = status === "paid" ? await awardStamp(updated) : null;
  res.json({ order: updated, loyalty });
});
