const MenuItem = require("../models/MenuItem");
const AppError = require("./AppError");
const {
  MAX_TABLES,
  PREORDER_MIN_MINUTES,
  PREORDER_MAX_DAYS,
  MAX_ITEMS_PER_ORDER,
  MAX_QTY_PER_ITEM,
} = require("../config/constants");

// Checks table number or pickup time
function parseOrderDetails(body) {
  const orderType = body.orderType;
  if (!["dinein", "preorder"].includes(orderType)) {
    throw new AppError(400, "orderType must be dinein or preorder");
  }

  if (orderType === "dinein") {
    const table = Number(body.tableNumber);
    if (!Number.isInteger(table) || table < 1 || table > MAX_TABLES) {
      throw new AppError(400, `Table number must be between 1 and ${MAX_TABLES}`);
    }
    return { orderType, tableNumber: table };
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
