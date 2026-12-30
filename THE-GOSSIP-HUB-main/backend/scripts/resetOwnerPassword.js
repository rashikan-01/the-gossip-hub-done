// Run:  npm run reset-owner
// Sets a NEW password for an existing owner/staff user.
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
  const result = await Staff.updateOne(
    { username },
    { $set: { passwordHash: await bcrypt.hash(password, 12) } }
  );

  if (result.matchedCount === 0) {
    console.log(`No user named "${username}" found. Check the username in Atlas (staffs collection).`);
  } else {
    console.log(`Password changed for "${username}". Now remove OWNER_PASSWORD from .env`);
  }
  await mongoose.disconnect();
})().catch((err) => {
  console.error(err.message);
  process.exit(1);
});