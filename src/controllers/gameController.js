const fs = require("fs");
const path = require("path");

const allowedTopics = [
  "arrays",
  "strings",
  "stacks",
  "queues",
  "linkedlists",
  "recursion"
];


// ================= START GAME =================
const startGame = (req, res) => {

  const { userId, topic } = req.body;

  if (!userId || !topic) {
    return res.status(400).json({ message: "UserId and topic required" });
  }

  if (!allowedTopics.includes(topic)) {
    return res.status(400).json({ message: "Invalid topic selected" });
  }

  const sessionPath = path.join(__dirname, "../../data/sessions.json");

  let sessions = [];

  if (fs.existsSync(sessionPath)) {
    sessions = JSON.parse(fs.readFileSync(sessionPath));
  }

  // remove old session for same user
  sessions = sessions.filter(s => s.userId !== userId);

  const newSession = {
    userId,
    topic,
    health: 100,
    score: 0,
    difficulty: "easy",
    correctStreak: 0,
    askedQuestions: []
  };

  sessions.push(newSession);

  fs.writeFileSync(sessionPath, JSON.stringify(sessions, null, 2));

  res.json({
    message: "Game started successfully",
    session: newSession
  });

};




// ================= GET QUESTION =================
const getQuestion = (req, res) => {

  const { userId } = req.query;

  if (!userId) {
    return res.status(400).json({ message: "UserId required" });
  }

  const sessionPath = path.join(__dirname, "../../data/sessions.json");
  const sessions = JSON.parse(fs.readFileSync(sessionPath));

  const userSession = sessions.find(s => s.userId === userId);

  if (!userSession) {
    return res.status(404).json({ message: "Session not found" });
  }

  const topic = userSession.topic;
  const difficulty = userSession.difficulty;

  const questionPath = path.join(
    __dirname,
    `../../data/questions/${topic}.json`
  );

  const questions = JSON.parse(fs.readFileSync(questionPath));

  // filter by difficulty + remove asked questions
  const filteredQuestions = questions.filter(
    q => q.difficulty === difficulty && !userSession.askedQuestions.includes(q.id)
  );

  if (filteredQuestions.length === 0) {

  // try next difficulty
  if (difficulty === "easy") userSession.difficulty = "medium";
  else if (difficulty === "medium") userSession.difficulty = "hard";
  else {
    return res.json({ message: "No more questions available" });
  }

  fs.writeFileSync(sessionPath, JSON.stringify(sessions, null, 2));

  return getQuestion(req, res);
}

  const randomIndex = Math.floor(
    Math.random() * filteredQuestions.length
  );

  const selectedQuestion = filteredQuestions[randomIndex];

  // store asked question
  userSession.askedQuestions.push(selectedQuestion.id);

  fs.writeFileSync(sessionPath, JSON.stringify(sessions, null, 2));

  // hide correct answer
  const { correctAnswer, ...questionWithoutAnswer } = selectedQuestion;

  res.json(questionWithoutAnswer);

};




// ================= SUBMIT ANSWER =================
const submitAnswer = (req, res) => {

  const { userId, questionId, selectedAnswer } = req.body;

  if (!userId || !questionId || !selectedAnswer) {
    return res.status(400).json({ message: "Missing required fields" });
  }

  const sessionPath = path.join(__dirname, "../../data/sessions.json");
  const sessions = JSON.parse(fs.readFileSync(sessionPath));

  const userSession = sessions.find(s => s.userId === userId);

  if (!userSession) {
    return res.status(404).json({ message: "Session not found" });
  }

  const topic = userSession.topic;

  const questionPath = path.join(
    __dirname,
    `../../data/questions/${topic}.json`
  );

  const questions = JSON.parse(fs.readFileSync(questionPath));

  const question = questions.find(q => q.id === questionId);

  if (!question) {
    return res.status(404).json({ message: "Question not found" });
  }

  let isCorrect = false;

  // ===== Correct Answer =====
  if (question.correctAnswer === selectedAnswer) {

    userSession.score += 10;
    userSession.correctStreak += 1;
    isCorrect = true;

    // difficulty upgrade
    if (userSession.correctStreak >= 5) {
      userSession.difficulty = "hard";
    }

    else if (userSession.correctStreak >= 3) {
      userSession.difficulty = "medium";
    }

  }

  // ===== Wrong Answer =====
  else {

    userSession.health -= 10;
    userSession.correctStreak = 0;

  }

  // health safety
  if (userSession.health <= 0) {
    userSession.health = 0;
  }


  // ================= GAME OVER =================
  if (userSession.health === 0) {

    const leaderboardPath = path.join(__dirname, "../../data/leaderboard.json");

    let leaderboard = [];

    if (fs.existsSync(leaderboardPath)) {
      leaderboard = JSON.parse(fs.readFileSync(leaderboardPath));
    }

    leaderboard.push({
      userId: userSession.userId,
      score: userSession.score
    });

    fs.writeFileSync(leaderboardPath, JSON.stringify(leaderboard, null, 2));
  }

  // save session
  fs.writeFileSync(sessionPath, JSON.stringify(sessions, null, 2));


  res.json({

    correct: isCorrect,
    correctAnswer: question.correctAnswer,
    updatedScore: userSession.score,
    updatedHealth: userSession.health,
    difficulty: userSession.difficulty,
    gameOver: userSession.health === 0

  });

};


module.exports = { startGame, getQuestion, submitAnswer };