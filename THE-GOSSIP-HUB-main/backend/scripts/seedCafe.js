// Run:  npm run seed-cafe
// Inserts initial cafe info from data/cafeData.js if missing; existing data is not overwritten.
require("dotenv").config();
const mongoose = require("mongoose");
const CafeInfo = require("../models/CafeInfo");
const cafeData = require("../data/cafeData");

(async () => {
  await mongoose.connect(process.env.DB_URL);
  const result = await CafeInfo.updateOne(
    { key: "main" },
    { $setOnInsert: { key: "main", ...cafeData } },
    { upsert: true }
  );
  console.log(result.upsertedCount ? "Seeded cafe info" : "Cafe info already exists");
  await mongoose.disconnect();
})().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
