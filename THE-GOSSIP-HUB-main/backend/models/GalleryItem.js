const mongoose = require("mongoose");

// Adds Cloudinary tricks to the link: smaller size and automatic best format (faster website)
function resize(url, transform) {
  return url.replace("/image/upload/", `/image/upload/${transform}/`);
}

const galleryItemSchema = new mongoose.Schema(
  {
    imageUrl: { type: String, required: true }, // original image link from Cloudinary
    publicId: { type: String, required: true, unique: true }, // needed to delete it from Cloudinary later
    caption: { type: String, trim: true, maxlength: 100, default: "" },
    category: { type: String, trim: true, maxlength: 40, default: "" }, // optional: Interior, Food, Events
    width: { type: Number },
    height: { type: Number },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (doc, ret) => {
        delete ret.id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

// Use these in the website: optimizedUrl for the big view, thumbUrl for small cards
galleryItemSchema.virtual("optimizedUrl").get(function () {
  return resize(this.imageUrl, "f_auto,q_auto,w_1200");
});
galleryItemSchema.virtual("thumbUrl").get(function () {
  return resize(this.imageUrl, "f_auto,q_auto,w_500");
});

galleryItemSchema.index({ createdAt: -1 });

module.exports = mongoose.model("GalleryItem", galleryItemSchema);
