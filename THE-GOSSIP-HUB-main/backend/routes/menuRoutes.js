const router = require("express").Router();
const c = require("../controllers/menuController");
const { requireStaff } = require("../middleware/auth");

// public
router.get("/", c.getItems);
router.get("/categories", c.getCategories);
router.get("/:id", c.getItem);

// staff only
router.post("/", requireStaff, c.createItem);
router.put("/:id", requireStaff, c.updateItem);
router.patch("/:id/availability", requireStaff, c.setAvailability);
router.delete("/:id", requireStaff, c.deleteItem);

module.exports = router;
