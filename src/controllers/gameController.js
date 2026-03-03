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


// ================== START GAME ==================
const startGame = (req, res) => {
  const { userId, topic } = req.body;

  if (!userId || !topic) {
    return res.status(400).json({ message: "UserId and topic required" });
  }

  if (!allowedTopics.includes(topic)) {
    return res.status(400).json({ message: "Invalid topic selected" });
  }

  const sessionPath = path.join(__dirname, "../../data/sessions.json");
  const sessions = JSON.parse(fs.readFileSync(sessionPath));

  const newSession = {
    userId,
    topic,
    health: 100,
    score: 0,
    difficulty: "easy",
    correctStreak: 0
  };

  sessions.push(newSession);

  fs.writeFileSync(sessionPath, JSON.stringify(sessions, null, 2));

  res.json({
    message: "Game started successfully",
    session: newSession
  });
};


// ================== GET QUESTION ==================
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

  const filteredQuestions = questions.filter(
    q => q.difficulty === difficulty
  );

  if (filteredQuestions.length === 0) {
    return res.status(404).json({ message: "No questions available" });
  }

  const randomIndex = Math.floor(
    Math.random() * filteredQuestions.length
  );

  const selectedQuestion = filteredQuestions[randomIndex];

  const { correctAnswer, ...questionWithoutAnswer } = selectedQuestion;

  res.json(questionWithoutAnswer);
};





//============POST SUBMIT ANSWER=========================//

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

  if (question.correctAnswer === selectedAnswer) {
    userSession.score += 10;
    userSession.correctStreak += 1;
    isCorrect = true;
  } else {
    userSession.health -= 10;
    userSession.correctStreak = 0;
  }

  // Save updated session
  fs.writeFileSync(sessionPath, JSON.stringify(sessions, null, 2));

  res.json({
    correct: isCorrect,
    updatedScore: userSession.score,
    updatedHealth: userSession.health
  });
};

module.exports = { startGame, getQuestion, submitAnswer };