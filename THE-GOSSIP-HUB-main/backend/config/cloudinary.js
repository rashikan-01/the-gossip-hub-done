const { v2: cloudinary } = require("cloudinary");

const get = (name) => (process.env[name] || "").trim();

cloudinary.config({
  cloud_name: get("CLOUDINARY_CLOUD_NAME"),
  api_key: get("CLOUDINARY_API_KEY"),
  api_secret: get("CLOUDINARY_API_SECRET"),
  secure: true,
});

// Which of the 3 values are missing from .env
function missingVars() {
  return ["CLOUDINARY_CLOUD_NAME", "CLOUDINARY_API_KEY", "CLOUDINARY_API_SECRET"].filter(
    (name) => !get(name)
  );
}

module.exports = { cloudinary, missingVars };
