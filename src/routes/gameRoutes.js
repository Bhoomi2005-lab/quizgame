const express = require("express");
const router = express.Router();

const { startGame, getQuestion } = require("../controllers/gameController");

router.post("/start", startGame);
router.get("/question", getQuestion);

module.exports = router;