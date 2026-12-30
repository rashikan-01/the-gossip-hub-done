const GalleryItem = require("../models/GalleryItem");
const { cloudinary, missingVars } = require("../config/cloudinary");
const AppError = require("../utils/AppError");
const asyncHandler = require("../utils/asyncHandler");

const FOLDER = "gossip-hub/gallery";
const clean = (v, max) => (v === undefined || v === null ? "" : String(v).trim().slice(0, max));

function assertCloudinaryReady() {
  const missing = missingVars();
  if (missing.length) {
    throw new AppError(500, `Cloudinary is not set up. Missing in .env: ${missing.join(", ")}`);
  }
}

// Sends one image (as bytes) to Cloudinary
function uploadBuffer(buffer) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: FOLDER,
        resource_type: "image",
        allowed_formats: ["jpg", "jpeg", "png", "webp"],
      },
      (error, result) => (error ? reject(error) : resolve(result))
    );
    stream.end(buffer);
  });
}

// If something fails halfway, remove the images that were already uploaded
async function removeUploaded(results) {
  await Promise.allSettled(results.map((r) => cloudinary.uploader.destroy(r.public_id)));
}

// GET /api/gallery?category=Interior&limit=50   (public)
exports.getItems = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.category) filter.category = String(req.query.category);
  const limit = Math.min(Number(req.query.limit) || 100, 200);
  const items = await GalleryItem.find(filter).sort({ createdAt: -1 }).limit(limit);
  res.json(items);
});

// GET /api/gallery/check   (staff) -> tests the Cloudinary keys, use this when uploads fail
exports.checkCloudinary = asyncHandler(async (req, res) => {
  assertCloudinaryReady();
  try {
    await cloudinary.api.ping();
  } catch (err) {
    throw new AppError(502, `Cloudinary says: ${err?.error?.message || err?.message || "unknown error"}`);
  }
  res.json({ ok: true, cloudName: process.env.CLOUDINARY_CLOUD_NAME.trim() });
});

// POST /api/gallery   (staff)   form-data: images (1 to 10 files), caption, category
exports.uploadItems = asyncHandler(async (req, res) => {
  assertCloudinaryReady();

  const files = req.files || [];
  if (files.length === 0) {
    throw new AppError(400, 'Choose at least one image (the form field must be named "images")');
  }

  const settled = await Promise.allSettled(files.map((f) => uploadBuffer(f.buffer)));
  const uploaded = settled.filter((s) => s.status === "fulfilled").map((s) => s.value);
  const failed = settled.find((s) => s.status === "rejected");

  if (failed) {
    await removeUploaded(uploaded);
    console.error("Cloudinary upload error:", failed.reason);
    const reason = failed.reason?.message || "unknown error";
    throw new AppError(502, `Image upload failed. Cloudinary says: ${reason}`);
  }

  const caption = clean(req.body.caption, 100);
  const category = clean(req.body.category, 40);

  try {
    const items = await GalleryItem.insertMany(
      uploaded.map((r) => ({
        imageUrl: r.secure_url,
        publicId: r.public_id,
        caption,
        category,
        width: r.width,
        height: r.height,
      }))
    );
    res.status(201).json(items);
  } catch (err) {
    await removeUploaded(uploaded); // database failed, so don't leave orphan images behind
    throw err;
  }
});

// PUT /api/gallery/:id   (staff)   { caption, category }
exports.updateItem = asyncHandler(async (req, res) => {
  const set = {};
  if (req.body.caption !== undefined) set.caption = clean(req.body.caption, 100);
  if (req.body.category !== undefined) set.category = clean(req.body.category, 40);
  if (Object.keys(set).length === 0) throw new AppError(400, "Send a caption or category to change");

  const item = await GalleryItem.findByIdAndUpdate(req.params.id, set, {
    returnDocument: "after",
    runValidators: true,
  });
  if (!item) throw new AppError(404, "Photo not found");
  res.json(item);
});

// DELETE /api/gallery/:id   (staff)   removes it from Cloudinary and the database
exports.deleteItem = asyncHandler(async (req, res) => {
  assertCloudinaryReady();
  const item = await GalleryItem.findById(req.params.id);
  if (!item) throw new AppError(404, "Photo not found");

  let result;
  try {
    result = await cloudinary.uploader.destroy(item.publicId, { resource_type: "image", invalidate: true });
  } catch (err) {
    throw new AppError(502, `Cloudinary says: ${err?.error?.message || err?.message || "unknown error"}`);
  }
  if (!["ok", "not found"].includes(result.result)) {
    throw new AppError(502, `Could not delete the image from Cloudinary (${result.result})`);
  }

  await item.deleteOne();
  res.json({ message: "Photo deleted" });
});
