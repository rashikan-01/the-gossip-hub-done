const GameScore = require("../models/GameScore");
const AppError = require("../utils/AppError");
const asyncHandler = require("../utils/asyncHandler");
const { MAX_GAME_SCORE } = require("../config/constants");

function parseSubmission(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new AppError(400, "Request body must be a valid JSON object");
  }

  if (typeof body.nickname !== "string") {
    throw new AppError(400, "Nickname must be between 2 and 24 characters");
  }
  const nickname = body.nickname.trim();
  if (nickname.length < 2 || nickname.length > 24) {
    throw new AppError(400, "Nickname must be between 2 and 24 characters");
  }

  const score = body.score;
  if (typeof score !== "number" || !Number.isInteger(score) || score < 0 || score > MAX_GAME_SCORE) {
    throw new AppError(400, `Score must be an integer between 0 and ${MAX_GAME_SCORE}`);
  }

  return { nickname, score };
}

function formatMine(doc, isNewBest) {
  const out = {
    nickname: doc.nickname,
    bestScore: doc.bestScore,
    updatedAt: doc.updatedAt,
  };
  if (isNewBest !== undefined) out.isNewBest = isNewBest;
  return out;
}

async function tryPromoteBest(customerId, nickname, score) {
  return GameScore.findOneAndUpdate(
    { customer: customerId, bestScore: { $lt: score } },
    { $set: { bestScore: score, nickname } },
    { returnDocument: "after", runValidators: true }
  );
}

// POST /api/game/score   { nickname, score }   (customer)
exports.submitScore = asyncHandler(async (req, res) => {
  const { nickname, score } = parseSubmission(req.body);
  const customerId = req.customer._id;

  const promoted = await tryPromoteBest(customerId, nickname, score);
  if (promoted) return res.json(formatMine(promoted, true));

  const existing = await GameScore.findOne({ customer: customerId });
  if (existing) return res.json(formatMine(existing, false));

  try {
    const created = await GameScore.create({ customer: customerId, nickname, bestScore: score });
    return res.status(201).json(formatMine(created, true));
  } catch (err) {
    // Another concurrent first-time submission inserted the document first.
    if (err.code !== 11000) throw err;
    const retried = await tryPromoteBest(customerId, nickname, score);
    if (retried) return res.json(formatMine(retried, true));
    const current = await GameScore.findOne({ customer: customerId });
    if (!current) throw err;
    return res.json(formatMine(current, false));
  }
});

// GET /api/game/leaderboard   (public)
exports.getLeaderboard = asyncHandler(async (req, res) => {
  const rows = await GameScore.find()
    .select("nickname bestScore -_id")
    .sort({ bestScore: -1, updatedAt: 1, _id: 1 })
    .limit(10);

  const leaderboard = rows.map((row, index) => ({
    rank: index + 1,
    nickname: row.nickname,
    bestScore: row.bestScore,
  }));
  res.json(leaderboard);
});

// GET /api/game/mine   (customer)
exports.getMyScore = asyncHandler(async (req, res) => {
  const doc = await GameScore.findOne({ customer: req.customer._id });
  if (!doc) throw new AppError(404, "No score saved yet");
  res.json(formatMine(doc));
});

/* ---------------- STAFF MODERATION ---------------- */

const NEUTRAL_NICKNAME = "Bean Catcher";
const forStaff = (d) => ({
  id: d._id,
  nickname: d.nickname,
  bestScore: d.bestScore,
  updatedAt: d.updatedAt,
  customer: d.customer ? { name: d.customer.name, phone: d.customer.phone } : null,
});

// GET /api/game/scores?limit=50   (staff) -> same order as the public leaderboard, with who it is
exports.listScores = asyncHandler(async (req, res) => {
  const limit = Math.min(Math.max(Math.floor(Number(req.query.limit)) || 50, 1), 100);
  const rows = await GameScore.find()
    .populate("customer", "name phone")
    .sort({ bestScore: -1, updatedAt: 1, _id: 1 })
    .limit(limit);
  res.json(rows.map(forStaff));
});

// PATCH /api/game/scores/:id/reset-nickname   (staff) -> keeps the score, replaces a rude name
exports.resetNickname = asyncHandler(async (req, res) => {
  const row = await GameScore.findByIdAndUpdate(
    req.params.id,
    { $set: { nickname: NEUTRAL_NICKNAME } },
    { returnDocument: "after", timestamps: false } // updatedAt breaks ties, so leave it alone
  ).populate("customer", "name phone");
  if (!row) throw new AppError(404, "Score not found");
  res.json(forStaff(row));
});

// DELETE /api/game/scores/:id   (staff)
exports.deleteScore = asyncHandler(async (req, res) => {
  const row = await GameScore.findByIdAndDelete(req.params.id);
  if (!row) throw new AppError(404, "Score not found");
  res.json({ message: "Score removed" });
});
