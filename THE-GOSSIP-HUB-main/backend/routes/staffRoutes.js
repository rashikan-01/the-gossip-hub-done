const router = require("express").Router();
const { staffLogin } = require("../controllers/authController");

router.post("/login", staffLogin);

module.exports = router;
