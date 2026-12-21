const router = require("express").Router();
const c = require("../controllers/orderController");
const { requireCustomer, requireStaff } = require("../middleware/auth");

// customer (keep "/mine" routes above "/:id")
router.post("/", requireCustomer, c.createOrder);
router.get("/mine", requireCustomer, c.getMyOrders);
router.get("/mine/:id", requireCustomer, c.getMyOrder);
router.post("/mine/:id/items", requireCustomer, c.addItems);
router.put("/mine/:id/items", requireCustomer, c.replaceItems);
router.patch("/mine/:id/cancel", requireCustomer, c.cancelMyOrder);
router.post("/mine/:id/reorder", requireCustomer, c.reorder);

// staff
router.get("/", requireStaff, c.listOrders);
router.patch("/:id/status", requireStaff, c.updateStatus);

module.exports = router;
