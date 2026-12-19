const router = require("express").Router();
const c = require("../controllers/ratingController");
const { requireCustomer, requireStaff } = require("../middleware/auth");

router.post("/", requireCustomer, c.createRating);
router.get("/", requireStaff, c.listRatings);

module.exports = router;
