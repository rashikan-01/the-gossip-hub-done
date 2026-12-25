// Keep all the "rules" of the cafe in one place so they are easy to change.
module.exports = {
  LOYALTY_SLOTS: 6, // 6 visits = 1 reward
  LOYALTY_MIN_BILL: Number(process.env.LOYALTY_MIN_BILL) || 0, // ask the lead if a minimum bill is needed for a stamp
  MAX_TABLES: Number(process.env.TABLE_COUNT) || 50,
  PREORDER_MIN_MINUTES: 15, // pickup must be at least this far ahead
  PREORDER_MAX_DAYS: 2,
  MAX_ITEMS_PER_ORDER: 30,
  MAX_QTY_PER_ITEM: 20,
  MAX_OPEN_ORDERS_PER_CUSTOMER: 5,
  MAX_HOSTEL_NAME_LENGTH: 100,
  FAILED_LOGIN_LIMIT: 5,
  LOCK_MINUTES: 15,
};
