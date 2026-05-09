const path = require("path");
const { readJSON, writeJSON } = require("../utils/fileHelper");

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

  let { userId, topic } = req.body;

  if (!userId || !topic) {
    return res.status(400).json({ message: "UserId and topic required" });
  }

  userId = userId.trim().toLowerCase();

  if (!allowedTopics.includes(topic)) {
    return res.status(400).json({ message: "Invalid topic selected" });
  }

  const sessionPath = path.join(__dirname, "../../data/sessions.json");

  let sessions = readJSON(sessionPath);

  // remove old session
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

  writeJSON(sessionPath, sessions);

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
  let sessions = readJSON(sessionPath);

  const userSession = sessions.find(
    s => s.userId === userId.trim().toLowerCase()
  );

  if (!userSession) {
    return res.status(404).json({ message: "Session not found" });
  }

  const topic = userSession.topic;
  const difficulty = userSession.difficulty;

  const questionPath = path.join(
    __dirname,
    `../../data/questions/${topic}.json`
  );

  const questions = readJSON(questionPath);

  let filteredQuestions = questions.filter(
    q =>
      q.difficulty === difficulty &&
      !userSession.askedQuestions.includes(q.id)
  );

  // 🔥 FALLBACK: If no questions left in current difficulty, grab ANY unused question
  if (filteredQuestions.length === 0) {
    filteredQuestions = questions.filter(
      q => !userSession.askedQuestions.includes(q.id)
    );
  }

  // 🔥 NO QUESTIONS LEFT AT ALL → SAVE SCORE
  if (filteredQuestions.length === 0) {
    saveToLeaderboard(userSession);
    return res.json({ message: "No more questions available" });
  }

  const randomIndex = Math.floor(Math.random() * filteredQuestions.length);
  const selectedQuestion = filteredQuestions[randomIndex];

  userSession.askedQuestions.push(selectedQuestion.id);

  writeJSON(sessionPath, sessions);

  const { correctAnswer, ...questionWithoutAnswer } = selectedQuestion;

  res.json(questionWithoutAnswer);
};




// ================= SUBMIT ANSWER =================
const submitAnswer = (req, res) => {

  const { userId, questionId, selectedAnswer } = req.body;

  if (!userId || !questionId || !selectedAnswer) {
    return res.status(400).json({ message: "Missing fields" });
  }

  const sessionPath = path.join(__dirname, "../../data/sessions.json");
  let sessions = readJSON(sessionPath);

  const userSession = sessions.find(
    s => s.userId === userId.trim().toLowerCase()
  );

  if (!userSession) {
    return res.status(404).json({ message: "Session not found" });
  }

  const topic = userSession.topic;

  const questionPath = path.join(
    __dirname,
    `../../data/questions/${topic}.json`
  );

  const questions = readJSON(questionPath);

  const question = questions.find(q => q.id === questionId);

  if (!question) {
    return res.status(404).json({ message: "Question not found" });
  }

  let isCorrect = false;

  // ✅ CORRECT
  if (question.correctAnswer === selectedAnswer) {

    userSession.score += 10;
    userSession.correctStreak += 1;
    isCorrect = true;

    if (userSession.correctStreak >= 5) {
      userSession.difficulty = "hard";
    } else if (userSession.correctStreak >= 3) {
      userSession.difficulty = "medium";
    }

  } else {

    // ❌ WRONG / TIME UP
    userSession.health -= 10;
    userSession.correctStreak = 0;
  }

  if (userSession.health <= 0) {
    userSession.health = 0;
  }

  // 🔥 GAME OVER
  if (userSession.health === 0) {
    saveToLeaderboard(userSession);
  }

  writeJSON(sessionPath, sessions);

  res.json({
    correct: isCorrect,
    correctAnswer: question.correctAnswer,
    updatedScore: userSession.score,
    updatedHealth: userSession.health,
    difficulty: userSession.difficulty,
    gameOver: userSession.health === 0
  });
};




// ================= LEADERBOARD FUNCTION =================
function saveToLeaderboard(userSession) {

  const leaderboardPath = path.join(__dirname, "../../data/leaderboard.json");

  let leaderboard = readJSON(leaderboardPath);

  const existing = leaderboard.find(l => l.userId === userSession.userId);

  if (existing) {
    if (userSession.score > existing.score) {
      existing.score = userSession.score;
    }
  } else {
    leaderboard.push({
      userId: userSession.userId,
      score: userSession.score
    });
  }

  writeJSON(leaderboardPath, leaderboard);
}




const User = require("../models/User");

// ================= LEADERBOARD GET API =================
const getLeaderboard = async (req, res) => {
  try {
    const leaderboardPath = path.join(__dirname, "../../data/leaderboard.json");
    let leaderboard = readJSON(leaderboardPath);
    
    // Sort highest score first
    leaderboard.sort((a, b) => b.score - a.score);
    
    // Fetch profile pics
    const enrichedLeaderboard = await Promise.all(leaderboard.map(async (entry) => {
      // Find user by username since userId is username in session
      const user = await User.findOne({ username: entry.userId });
      return {
        ...entry,
        profilePic: user ? user.profilePic : "",
        accuracy: "100%", // Mock data for now
        streak: "🔥 3" // Mock data for now
      };
    }));
    
    res.json(enrichedLeaderboard);
  } catch (error) {
    console.error("Leaderboard error:", error);
    res.status(500).json({ message: "Server error fetching leaderboard" });
  }
};

module.exports = { startGame, getQuestion, submitAnswer, getLeaderboard };