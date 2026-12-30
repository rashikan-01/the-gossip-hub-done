const router = require("express").Router();
const rateLimit = require("express-rate-limit");
const c = require("../controllers/gameController");
const { requireCustomer, requireStaff } = require("../middleware/auth");

// A round lasts 30s, so 10 submissions per minute leaves room for retries.
const scoreLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many score submissions, please try again shortly" },
});

router.post("/score", requireCustomer, scoreLimiter, c.submitScore);
router.get("/leaderboard", c.getLeaderboard);
router.get("/mine", requireCustomer, c.getMyScore);

// staff moderation
router.get("/scores", requireStaff, c.listScores);
router.patch("/scores/:id/reset-nickname", requireStaff, c.resetNickname);
router.delete("/scores/:id", requireStaff, c.deleteScore);

module.exports = router;
