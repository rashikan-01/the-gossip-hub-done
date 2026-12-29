const multer = require("multer");
const AppError = require("../utils/AppError");

const MAX_FILE_MB = 5;
const MAX_FILES = 10;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

// Files stay in memory and go straight to Cloudinary, nothing is saved on the server disk
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_FILE_MB * 1024 * 1024, files: MAX_FILES },
  fileFilter: (req, file, cb) => {
    if (ALLOWED_TYPES.includes(file.mimetype)) return cb(null, true);
    cb(new AppError(400, "Only JPG, PNG or WebP images are allowed"));
  },
});

// The form field must be named "images"
module.exports = { uploadImages: upload.array("images", MAX_FILES), MAX_FILE_MB, MAX_FILES };
