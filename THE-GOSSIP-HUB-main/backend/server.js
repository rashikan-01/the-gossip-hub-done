require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const rateLimit = require("express-rate-limit");
const errorHandler = require("./middleware/errorHandler");
const { buildCorsOptions } = require("./config/cors");

if (!process.env.DB_URL) {
  console.error("DB_URL is missing in .env");
  process.exit(1);
}
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  console.error("JWT_SECRET is missing or too short in .env (use at least 32 characters)");
  process.exit(1);
}

let corsOptions;
try {
  corsOptions = buildCorsOptions(process.env);
} catch (err) {
  console.error(err.message);
  process.exit(1);
}

const app = express();

app.set("trust proxy", 1); // needed on Render so rate limiting sees the real user IP

app.use(cors(corsOptions));
app.use(express.json({ limit: "100kb" }));

// Slows down PIN / password guessing
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 50,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many attempts, please try again later" },
});
app.use("/api/auth/login", loginLimiter);
app.use("/api/auth/register", loginLimiter);
app.use("/api/staff/login", loginLimiter);

app.get("/api/health", (req, res) => res.json({ message: "Gossip Hub API is running" }));

app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/staff", require("./routes/staffRoutes"));
app.use("/api/menu", require("./routes/menuRoutes"));
app.use("/api/customers", require("./routes/customerRoutes"));
app.use("/api/orders", require("./routes/orderRoutes"));
app.use("/api/ratings", require("./routes/ratingRoutes"));
app.use("/api/gallery", require("./routes/galleryRoutes"));
app.use("/api/loyalty", require("./routes/loyaltyRoutes"));
app.use("/api/contact", require("./routes/contactRoutes"));
app.use("/api/cafe", require("./routes/cafeRoutes"));
app.use("/api/game", require("./routes/gameRoutes"));

app.use((req, res) => res.status(404).json({ message: "Route not found" }));
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

mongoose
  .connect(process.env.DB_URL)
  .then(() => {
    console.log("MongoDB connected");
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch((err) => {
    console.log("DB connection error:", err.message);
    process.exit(1);
  });
