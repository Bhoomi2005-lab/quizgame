const express = require("express");
const router = express.Router();

const { startGame, getQuestion, submitAnswer } = require("../controllers/gameController");

router.post("/start", startGame);
router.get("/question", getQuestion);
router.post("/answer", submitAnswer);


module.exports = router;