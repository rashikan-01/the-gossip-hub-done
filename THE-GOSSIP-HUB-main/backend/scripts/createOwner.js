// Run once:  npm run create-owner
require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const Staff = require("../models/Staff");

(async () => {
  const username = (process.env.OWNER_USERNAME || "").trim().toLowerCase();
  const password = process.env.OWNER_PASSWORD || "";
  if (!username || password.length < 8) {
    console.error("Set OWNER_USERNAME and OWNER_PASSWORD (at least 8 characters) in .env first");
    process.exit(1);
  }
  await mongoose.connect(process.env.DB_URL);
  await Staff.create({
    username,
    passwordHash: await bcrypt.hash(password, 12),
    role: "owner",
  });
  console.log(`Owner "${username}" created. Now remove OWNER_PASSWORD from .env`);
  await mongoose.disconnect();
})().catch((err) => {
  console.error(err.code === 11000 ? "This username already exists" : err.message);
  process.exit(1);
});
