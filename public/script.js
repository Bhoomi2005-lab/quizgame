let currentQuestionId = null;
let timer;
let timeLeft = 15;


// ================= START GAME =================
function startGame() {

  const userId = document.getElementById("username").value;
  const topic = document.getElementById("topic").value;

  if (!userId) {
    alert("Please enter username");
    return;
  }

  fetch("/api/game/start", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ userId, topic })
  })
  .then(res => res.json())
  .then(data => {

    localStorage.setItem("userId", userId);

    window.location.href = "game.html";

  })
  .catch(err => console.error("Error:", err));

}


// ================= LOAD QUESTION =================
function loadQuestion() {

  const userId = localStorage.getItem("userId");

  if (!userId) {
    window.location.href = "index.html";
    return;
  }

  fetch(`/api/game/question?userId=${userId}`)
    .then(res => res.json())
    .then(data => {

      // If no questions left
      if (data.message) {

        localStorage.setItem(
          "finalScore",
          document.getElementById("score").innerText
        );

        window.location.href = "leaderboard.html";
        return;
      }

      currentQuestionId = data.id;

      document.getElementById("questionText").innerText = data.question;

      // clear feedback
      document.getElementById("feedback").innerText = "";

      const optionsDiv = document.getElementById("options");
      optionsDiv.innerHTML = "";

      data.options.forEach(option => {

        const btn = document.createElement("button");
        btn.innerText = option;

        btn.onclick = () => {

          const buttons = document.querySelectorAll("#options button");
          buttons.forEach(b => b.disabled = true);

          submitAnswer(option);

        };

        optionsDiv.appendChild(btn);

      });

      startTimer();

    })
    .catch(err => console.error("Error:", err));

}


// ================= TIMER =================
function startTimer() {

  clearInterval(timer);

  timeLeft = 15;

  document.getElementById("timer").innerText = timeLeft;

  timer = setInterval(() => {

    timeLeft--;

    document.getElementById("timer").innerText = timeLeft;

    if (timeLeft <= 0) {

      clearInterval(timer);

      submitAnswer("TIME_UP");

    }

  }, 1000);

}


// ================= SUBMIT ANSWER =================
function submitAnswer(selectedAnswer) {

  clearInterval(timer);

  const userId = localStorage.getItem("userId");

  fetch("/api/game/answer", {

    method: "POST",
    headers: { "Content-Type": "application/json" },

    body: JSON.stringify({
      userId,
      questionId: currentQuestionId,
      selectedAnswer
    })

  })
  .then(res => res.json())
  .then(data => {

    document.getElementById("score").innerText = data.updatedScore;
    document.getElementById("health").innerText = data.updatedHealth;
    document.getElementById("difficulty").innerText = data.difficulty;

    const feedback = document.getElementById("feedback");

    if (data.correct) {

      feedback.innerText = "✅ Correct Answer!";
      feedback.className = "correct";

    } else {

      feedback.innerText = "❌ Wrong! Correct answer: " + data.correctAnswer;
      feedback.className = "wrong";

    }

    if (data.gameOver) {

      localStorage.setItem("finalScore", data.updatedScore);

      setTimeout(() => {
        window.location.href = "leaderboard.html";
      }, 1500);

    } else {

      setTimeout(() => {
        loadQuestion();
      }, 1500);

    }

  })
  .catch(err => console.error("Error:", err));

}