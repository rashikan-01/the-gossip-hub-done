const router = require("express").Router();
const rateLimit = require("express-rate-limit");
const { staffLogin } = require("../controllers/authController");
const c = require("../controllers/staffController");
const { requireStaff, requireOwner } = require("../middleware/auth");

const passwordLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many attempts, please try again later" },
});

router.post("/login", staffLogin);

// any staff
router.patch("/password", requireStaff, passwordLimiter, c.changePassword);

// owner only
router.get("/", requireStaff, requireOwner, c.listStaff);
router.post("/", requireStaff, requireOwner, c.createStaff);
router.delete("/:id", requireStaff, requireOwner, c.deleteStaff);

module.exports = router;
