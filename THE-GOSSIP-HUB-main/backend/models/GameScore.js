const mongoose = require("mongoose");
const { MAX_GAME_SCORE } = require("../config/constants");

const gameScoreSchema = new mongoose.Schema(
  {
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Customer",
      required: true,
      unique: true,
    },
    nickname: { type: String, required: true, trim: true, minlength: 2, maxlength: 24 },
    bestScore: {
      type: Number,
      required: true,
      min: 0,
      max: MAX_GAME_SCORE,
      validate: [Number.isInteger, "bestScore must be a non-negative integer"],
    },
  },
  { timestamps: true }
);

// Supports top-10 queries with deterministic tie-breaking.
gameScoreSchema.index({ bestScore: -1, updatedAt: 1, _id: 1 });

module.exports = mongoose.model("GameScore", gameScoreSchema);
