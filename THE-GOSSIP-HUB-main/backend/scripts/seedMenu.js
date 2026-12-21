// Run:  npm run seed
// Adds the items from data/menuData.js. Items already in the database are NOT changed.
require("dotenv").config();
const mongoose = require("mongoose");
const MenuItem = require("../models/MenuItem");
const menu = require("../data/menuData");

(async () => {
  await mongoose.connect(process.env.DB_URL);
  const ops = menu.map((item) => ({
    updateOne: {
      filter: { name: item.name, category: item.category },
      update: { $setOnInsert: { ...item, available: true } },
      upsert: true,
    },
  }));
  const result = await MenuItem.bulkWrite(ops);
  console.log(`Added ${result.upsertedCount} new items, ${menu.length - result.upsertedCount} were already there`);
  await mongoose.disconnect();
})().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
