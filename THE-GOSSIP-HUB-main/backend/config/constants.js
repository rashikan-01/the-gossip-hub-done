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
  GAME_DURATION_MS: 30000,
  GAME_SPAWN_INTERVAL_MS: 650,
  MAX_GAME_SCORE: Math.floor(30000 / 650) + 1, // 47 beans max in one 30s round
  FAILED_LOGIN_LIMIT: 5,
  LOCK_MINUTES: 15,
};
