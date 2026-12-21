const router = require("express").Router();
const c = require("../controllers/authController");
const { requireCustomer } = require("../middleware/auth");

router.post("/register", c.register);
router.post("/login", c.login);
router.get("/me", requireCustomer, c.me);

module.exports = router;
