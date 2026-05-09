const userId = localStorage.getItem("username") || "Guest";
const topic = localStorage.getItem("topic");

let currentQuestion = null;
let timer;
let timeLeft = 15;

let isAnswered = false;
let isLoading = false;

// ===== START GAME =====
async function startGame() {
  if (!topic) {
    window.location.href = "index.html";
    return;
  }

  try {
    const response = await fetch("http://localhost:3000/api/game/start", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, topic })
    });

    if (!response.ok) {
      window.location.href = "index.html";
      return;
    }

    startTimer();
    loadQuestion();
  } catch (err) {
    console.error(err);
  }
}

startGame();


// ===== LOAD QUESTION =====
async function loadQuestion() {
  if (isLoading) return;

  isLoading = true;
  isAnswered = false;

  try {
    const res = await fetch(
      `http://localhost:3000/api/game/question?userId=${userId}`
    );

    const data = await res.json();

    if (!data || data.message) {
      endGame();
      return;
    }

    currentQuestion = data;

    const qEl = document.getElementById("question");
    const optionsDiv = document.getElementById("options");

    // Immediately update text, removing opacity glitches
    qEl.innerText = data.question;
    optionsDiv.innerHTML = "";

    data.options.forEach(opt => {
      const btn = document.createElement("button");
      btn.className = "option";
      btn.innerText = opt;

      btn.onclick = () => {
        if (!isAnswered && !isLoading) {
          submitAnswer(opt);
        }
      };

      optionsDiv.appendChild(btn);
    });

    isLoading = false;

  } catch (err) {
    console.error(err);
    isLoading = false;
  }
}


// ===== TIMER =====
function startTimer() {
  clearInterval(timer);
  timeLeft = 60; // Set game time to 60 seconds

  const timerEl = document.getElementById("timer");
  timerEl.innerText = timeLeft;
  timerEl.style.color = "#00f5ff";

  timer = setInterval(() => {

    timeLeft--;
    timerEl.innerText = timeLeft;

    if (timeLeft <= 10) {
      timerEl.style.color = "red";
    } else {
      timerEl.style.color = "#00f5ff";
    }

    if (timeLeft <= 0) {
      clearInterval(timer);
      endGame();
    }

  }, 1000);
}


// ===== SUBMIT ANSWER =====
async function submitAnswer(selectedOption) {
  if (isAnswered) return;

  isAnswered = true;

  disableOptions();

  try {
    const res = await fetch("http://localhost:3000/api/game/answer", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        userId,
        questionId: currentQuestion.id,
        selectedAnswer: selectedOption
      })
    });

    const data = await res.json();

    // 🔥 UPDATE UI
    document.getElementById("score").innerText = data.updatedScore;
    document.getElementById("health").innerText = data.updatedHealth;

    // 🔥 highlight answers (better than alert)
    highlightAnswer(selectedOption, data.correctAnswer);

    // 🔥 wait before next question (smooth UX)
    setTimeout(() => {
      if (data.gameOver) {
        endGame();
      } else {
        loadQuestion();
      }
    }, 1200);

  } catch (err) {
    console.error(err);
  }
}


// ===== DISABLE OPTIONS =====
function disableOptions() {
  const buttons = document.querySelectorAll(".option");
  buttons.forEach(btn => {
    btn.disabled = true;
    btn.style.cursor = "not-allowed";
  });
}


// ===== HIGHLIGHT ANSWER =====
function highlightAnswer(selected, correct) {
  const buttons = document.querySelectorAll(".option");

  buttons.forEach(btn => {
    if (btn.innerText === correct) {
      btn.style.backgroundColor = "green";
      btn.style.color = "white";
    }

    if (btn.innerText === selected && selected !== correct) {
      btn.style.backgroundColor = "red";
      btn.style.color = "white";
    }
  });
}


// ===== END GAME =====
function endGame() {
  localStorage.setItem(
    "finalScore",
    document.getElementById("score").innerText
  );

  window.location.href = "result.html";
}