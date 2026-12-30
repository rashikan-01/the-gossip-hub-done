const router = require("express").Router();
const c = require("../controllers/galleryController");
const { requireStaff } = require("../middleware/auth");
const { uploadImages } = require("../middleware/upload");

// public: the website shows these
router.get("/", c.getItems);

// staff only (login check comes first, so strangers can't send big files)
router.get("/check", requireStaff, c.checkCloudinary);
router.post("/", requireStaff, uploadImages, c.uploadItems);
router.put("/:id", requireStaff, c.updateItem);
router.delete("/:id", requireStaff, c.deleteItem);

module.exports = router;
