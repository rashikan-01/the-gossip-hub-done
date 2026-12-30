const router = require("express").Router();
const rateLimit = require("express-rate-limit");
const c = require("../controllers/authController");
const { requireCustomer } = require("../middleware/auth");

// Slows down guessing the current PIN from a phone left logged in
const pinLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many attempts, please try again later" },
});

router.post("/register", c.register);
router.post("/login", c.login);
router.get("/me", requireCustomer, c.me);
router.patch("/pin", requireCustomer, pinLimiter, c.changePin);

module.exports = router;
