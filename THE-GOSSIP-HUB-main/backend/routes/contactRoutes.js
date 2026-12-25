const router = require("express").Router();
const rateLimit = require("express-rate-limit");
const c = require("../controllers/contactController");
const { requireStaff } = require("../middleware/auth");

// Throttle public submissions per IP to reduce spam.
const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many inquiries, please try again later" },
});

router.post("/", contactLimiter, c.createInquiry);
router.get("/", requireStaff, c.listInquiries);
router.patch("/:id/status", requireStaff, c.updateInquiryStatus);

module.exports = router;
