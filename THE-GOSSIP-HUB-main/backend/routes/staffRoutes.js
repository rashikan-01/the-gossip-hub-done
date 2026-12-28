const router = require("express").Router();
const rateLimit = require("express-rate-limit");
const { staffLogin } = require("../controllers/authController");
const c = require("../controllers/staffController");
const { requireStaff, requireOwner } = require("../middleware/auth");

const credentialLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many attempts, please try again later" },
});

router.post("/login", staffLogin);

// any staff
router.patch("/password", requireStaff, credentialLimiter, c.changePassword);
router.post("/customers/reset-pin", requireStaff, credentialLimiter, c.resetCustomerPin);

// owner only
router.get("/", requireStaff, requireOwner, c.listStaff);
router.post("/", requireStaff, requireOwner, c.createStaff);
router.post("/:id/reset-password", requireStaff, requireOwner, c.resetStaffPassword);
router.delete("/:id", requireStaff, requireOwner, c.deleteStaff);

module.exports = router;
