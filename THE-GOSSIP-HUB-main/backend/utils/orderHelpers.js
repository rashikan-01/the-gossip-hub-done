const MenuItem = require("../models/MenuItem");
const AppError = require("./AppError");
const { resolveTable } = require("./tableQr");
const { normalizePhone, isValidPhone } = require("./phone");
const {
  PREORDER_MIN_MINUTES,
  PREORDER_MAX_DAYS,
  MAX_ITEMS_PER_ORDER,
  MAX_QTY_PER_ITEM,
  MAX_HOSTEL_NAME_LENGTH,
} = require("../config/constants");

// Checks table QR token/number, pickup time, or hostel delivery details
function parseOrderDetails(body, customer) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new AppError(400, "Order details must be a valid JSON object");
  }

  const orderType = body.orderType;
  if (!["dinein", "preorder", "delivery"].includes(orderType)) {
    throw new AppError(400, "orderType must be dinein, preorder or delivery");
  }

  if (orderType === "dinein") {
    const tableNumber = resolveTable({
      tableToken: body.tableToken,
      tableNumber: body.tableNumber,
    });
    return { orderType, tableNumber };
  }

  if (orderType === "delivery") {
    if (typeof body.hostelName !== "string") {
      throw new AppError(400, "Enter a valid hostel name");
    }
    const hostelName = body.hostelName.trim();
    if (!hostelName) {
      throw new AppError(400, "Enter a valid hostel name");
    }
    if (hostelName.length > MAX_HOSTEL_NAME_LENGTH) {
      throw new AppError(400, `Hostel name must be at most ${MAX_HOSTEL_NAME_LENGTH} characters`);
    }

    // Always use the authenticated customer's registered phone, never request input.
    const deliveryPhone = normalizePhone(customer && customer.phone);
    if (!isValidPhone(deliveryPhone)) {
      throw new AppError(400, "A valid registered mobile number is required for delivery");
    }
    return { orderType, hostelName, deliveryPhone };
  }

  const pickup = new Date(body.pickupTime);
  if (isNaN(pickup)) throw new AppError(400, "Enter a valid pickup time");
  const now = Date.now();
  if (pickup.getTime() < now + PREORDER_MIN_MINUTES * 60 * 1000) {
    throw new AppError(400, `Pickup time must be at least ${PREORDER_MIN_MINUTES} minutes from now`);
  }
  if (pickup.getTime() > now + PREORDER_MAX_DAYS * 24 * 60 * 60 * 1000) {
    throw new AppError(400, `You can pre-order only up to ${PREORDER_MAX_DAYS} days ahead`);
  }
  return { orderType, pickupTime: pickup };
}

// Takes [{ menuItemId, variantLabel, quantity, note }] and builds the order items.
// Prices always come from the database, never from the frontend.
async function buildOrderItems(rawItems) {
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    throw new AppError(400, "Add at least one item");
  }
  if (rawItems.length > MAX_ITEMS_PER_ORDER) {
    throw new AppError(400, `An order can have at most ${MAX_ITEMS_PER_ORDER} items`);
  }

  const ids = rawItems.map((i) => i && i.menuItemId);
  const menuItems = await MenuItem.find({ _id: { $in: ids } });
  const byId = new Map(menuItems.map((m) => [String(m._id), m]));

  const items = [];
  let total = 0;

  for (const raw of rawItems) {
    const menu = byId.get(String(raw.menuItemId));
    if (!menu) throw new AppError(404, "One of the items is not on the menu");
    if (!menu.available) throw new AppError(400, `${menu.name} is sold out right now`);

    const quantity = Number(raw.quantity);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > MAX_QTY_PER_ITEM) {
      throw new AppError(400, `Quantity must be between 1 and ${MAX_QTY_PER_ITEM}`);
    }

    let variant;
    if (raw.variantLabel) variant = menu.variants.find((v) => v.label === raw.variantLabel);
    else if (menu.variants.length === 1) variant = menu.variants[0];
    if (!variant) throw new AppError(400, `Please choose a valid option for ${menu.name}`);

    items.push({
      menuItem: menu._id,
      name: menu.name,
      variantLabel: variant.label,
      price: variant.price,
      quantity,
      note: raw.note ? String(raw.note).trim().slice(0, 200) : "",
    });
    total += variant.price * quantity;
  }

  return { items, total };
}

module.exports = { parseOrderDetails, buildOrderItems };
