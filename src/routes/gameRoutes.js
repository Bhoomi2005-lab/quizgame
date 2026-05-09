const express = require("express");
const router = express.Router();

const { startGame, getQuestion, submitAnswer, getLeaderboard } = require("../controllers/gameController");

router.post("/start", startGame);
router.get("/question", getQuestion);
router.post("/answer", submitAnswer);
router.get("/leaderboard", getLeaderboard);

module.exports = router;