// For an owner who forgot their password:  npm run reset-owner -- <username>
require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const Staff = require("../models/Staff");
const { makeTemporaryPassword } = require("../utils/credentials");

(async () => {
  const username = (process.argv[2] || process.env.OWNER_USERNAME || "").trim().toLowerCase();
  if (!username) throw new Error("Usage: npm run reset-owner -- <username>");
  await mongoose.connect(process.env.DB_URL);
  const password = makeTemporaryPassword();
  const owner = await Staff.findOneAndUpdate(
    { username, role: "owner" },
    {
      $set: { passwordHash: await bcrypt.hash(password, 12), passwordIsTemporary: true },
      $inc: { tokenVersion: 1 },
    }
  );
  if (!owner) throw new Error(`No owner account called "${username}"`);
  console.log(`Temporary password for "${username}": ${password}`);
  console.log("Log in and change it under My account.");
  await mongoose.disconnect();
})().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
