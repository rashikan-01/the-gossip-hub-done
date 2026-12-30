const router = require("express").Router();
const c = require("../controllers/cafeController");
const AppError = require("../utils/AppError");
const { requireStaff } = require("../middleware/auth");

function requireOwner(req, res, next) {
  if (!req.staff || req.staff.role !== "owner") {
    return next(new AppError(403, "Only the owner can update cafe information"));
  }
  next();
}

router.get("/", c.getCafeInfo);
router.put("/", requireStaff, requireOwner, c.upsertCafeInfo);

module.exports = router;
