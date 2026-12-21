const router = require("express").Router();
const c = require("../controllers/customerController");
const { requireCustomer } = require("../middleware/auth");

router.use(requireCustomer);

router.get("/me/favourites", c.getFavourites);
router.post("/me/favourites/:menuItemId", c.addFavourite);
router.delete("/me/favourites/:menuItemId", c.removeFavourite);

module.exports = router;
