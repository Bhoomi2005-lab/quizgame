console.log("script loaded");

let currentQuestionId = null;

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
    if (data.message) {
      localStorage.setItem("userId", userId);
      window.location.href = "game.html";
    } else {
      alert("Failed to start game");
    }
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
      if (data.message) {
        alert(data.message);
        return;
      }

      currentQuestionId = data.id;

      document.getElementById("questionText").innerText = data.question;

      const optionsDiv = document.getElementById("options");
      optionsDiv.innerHTML = "";

      data.options.forEach(option => {
        const btn = document.createElement("button");
        btn.innerText = option;
        btn.onclick = () => submitAnswer(option);
        optionsDiv.appendChild(btn);
      });
    })
    .catch(err => console.error("Error:", err));
}

// ================= SUBMIT ANSWER =================
function submitAnswer(selectedAnswer) {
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

    if (data.gameOver) {
      alert("Game Over!");
      window.location.href = "leaderboard.html";
    } else {
      loadQuestion();
    }
  })
  .catch(err => console.error("Error:", err));
}