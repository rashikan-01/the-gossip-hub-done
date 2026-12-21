const router = require("express").Router();
const c = require("../controllers/loyaltyController");
const { requireCustomer, requireStaff } = require("../middleware/auth");

router.get("/me", requireCustomer, c.myPass);
router.get("/customer/:phone", requireStaff, c.checkCustomer);
router.post("/redeem", requireStaff, c.redeem);

module.exports = router;
