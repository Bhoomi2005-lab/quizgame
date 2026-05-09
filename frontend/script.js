console.log("JS LOADED");

// ---------- TAB SWITCH ----------
function switchTab(tab) {
  document.getElementById("panel-login").style.display =
    tab === "login" ? "block" : "none";
  document.getElementById("panel-signup").style.display =
    tab === "signup" ? "block" : "none";
}

// ---------- PASSWORD TOGGLE ----------
function togglePw(id, eye) {
  const input = document.getElementById(id);

  if (input.type === "password") {
    input.type = "text";
    eye.textContent = "🙈";
  } else {
    input.type = "password";
    eye.textContent = "👁";
  }
}

// ---------- LOGIN ----------
async function handleLogin() {
  const email = document.getElementById("login-email").value;
  const password = document.getElementById("login-password").value;

  try {
    const res = await fetch("http://localhost:3000/api/auth/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ email, password })
    });

    const data = await res.json();

    if (data.token) {
      localStorage.setItem("token", data.token);
      alert("Login successful");

      window.location.href = "home.html";
    } else {
      alert(data.message || "Login failed");
    }

  } catch (err) {
    alert("Server error");
  }
}

// ---------- SIGNUP ----------
async function handleSignup() {
  const username = document.getElementById("signup-username").value;
  const email = document.getElementById("signup-email").value;
  const password = document.getElementById("signup-password").value;
  const profilePicInput = document.getElementById("signup-profile-pic");

  const formData = new FormData();
  formData.append("username", username);
  formData.append("email", email);
  formData.append("password", password);
  
  if (profilePicInput.files.length > 0) {
    formData.append("profilePic", profilePicInput.files[0]);
  }

  try {
    const res = await fetch("http://localhost:3000/api/auth/signup", {
      method: "POST",
      // Remove Content-Type so browser sets multipart/form-data with boundary automatically
      body: formData
    });

    const data = await res.json();

    if (res.status === 200 && data.token) {
      localStorage.setItem("token", data.token);
      alert("Signup successful! You are now logged in.");
      window.location.href = "home.html";
    } else if (res.status === 200) {
      // Fallback just in case token isn't returned
      alert("Signup successful");
      switchTab("login");
    } else {
      alert(data.message);
    }

  } catch (err) {
    alert("Server error");
  }
}

/* ===============================
   🔥 TOPIC SELECTION (FIXED)
================================ */

let selectedTopic = null;

function selectTopic(e, topic) {
  console.log("CLICKED:", topic);
  selectedTopic = topic;

  document.querySelectorAll(".topic-card").forEach(card =>
    card.classList.remove("selected")
  );

  e.currentTarget.classList.add("selected");
}

function startQuiz() {

  if (!selectedTopic) {
    alert("Please select a topic ⚠️");
    return;
  }

  localStorage.setItem("topic", selectedTopic);

  window.location.href = "quiz.html";
}

/* ===============================
   🔥 USER PROFILE & UI
================================ */

// Dropdown toggle
function toggleDropdown() {
  const dropdown = document.getElementById("profileDropdown");
  if (dropdown) {
    dropdown.classList.toggle("show");
  }
}

// Toast notification
function showToast(msg) {
  const toast = document.getElementById("toast");
  if (toast) {
    toast.textContent = msg;
    toast.className = "toast show";
    setTimeout(() => { toast.className = toast.className.replace("show", ""); }, 3000);
  }
}

// Load profile info
async function loadUserProfile() {
  const token = localStorage.getItem("token");
  if (!token) return;

  try {
    const res = await fetch("http://localhost:3000/api/auth/profile", {
      headers: {
        "Authorization": `Bearer ${token}`
      }
    });

    const data = await res.json();
    if (res.ok && data.user) {
      const user = data.user;
      
      localStorage.setItem("userId", user._id);
      localStorage.setItem("username", user.username);
      
      const avatarImg = document.getElementById("avatarImg");
      const avatarInitials = document.getElementById("avatarInitials");
      const dropAvatarImg = document.getElementById("dropAvatarImg");
      const dropInitials = document.getElementById("dropInitials");
      const dropName = document.getElementById("dropName");
      const dropHandle = document.querySelector(".dropdown-handle");
      
      const username = user.username || "User";
      const initials = username.substring(0, 2).toUpperCase();

      if (avatarInitials) avatarInitials.textContent = initials;
      if (dropInitials) dropInitials.textContent = initials;
      if (dropName) dropName.textContent = username;
      if (dropHandle) dropHandle.textContent = "@" + username.toLowerCase();

      if (user.profilePic) {
        if (avatarImg) {
          avatarImg.src = user.profilePic;
          avatarImg.style.display = "block";
          if (avatarInitials) avatarInitials.style.display = "none";
        }
        if (dropAvatarImg) {
          dropAvatarImg.src = user.profilePic;
          dropAvatarImg.style.display = "block";
          if (dropInitials) dropInitials.style.display = "none";
        }
      }
    }
  } catch (err) {
    console.error("Failed to load profile", err);
  }
}

// Load profile on DOM load if we are on a page with profile avatar
document.addEventListener("DOMContentLoaded", () => {
  if (document.getElementById("profileWrap")) {
    loadUserProfile();
  }


});

// ---------- GOOGLE LOGIN ----------
async function handleGoogleResponse(response) {
  try {
    const res = await fetch("http://localhost:3000/api/auth/google", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ 
        credential: response.credential,
        clientId: "828889097356-fqehvcs5d3scumu8qqqnlchv4it7k62i.apps.googleusercontent.com"
      })
    });
    
    const data = await res.json();
    if (data.token) {
      localStorage.setItem("token", data.token);
      showToast("Google Login successful");
      setTimeout(() => {
        window.location.href = "home.html";
      }, 1000);
    } else {
      alert(data.message || "Google Login failed");
    }
  } catch (err) {
    alert("Server error");
  }
}

// ---------- LEADERBOARD ----------
async function loadLeaderboard() {
  try {
    const res = await fetch("http://localhost:3000/api/game/leaderboard");
    if (!res.ok) return;
    
    const data = await res.json();
    const tbody = document.getElementById("tbody");
    if (!tbody) return; // Not on leaderboard page
    
    tbody.innerHTML = "";
    
    const myUsername = localStorage.getItem("username");
    
    data.forEach((entry, index) => {
      const rank = index + 1;
      const isMe = entry.userId === myUsername ? "highlight-row" : "";
      
      let picHtml = `<div style="display:inline-block; width:30px; height:30px; background:#444; border-radius:50%; margin-right:10px; vertical-align:middle;"></div>`;
      if (entry.profilePic) {
        const picUrl = entry.profilePic.startsWith("http") ? entry.profilePic : `http://localhost:3000/${entry.profilePic}`;
        picHtml = `<img src="${picUrl}" style="width:30px; height:30px; border-radius:50%; margin-right:10px; object-fit:cover; vertical-align:middle;">`;
      }
      
      const row = document.createElement("div");
      row.className = `lb-row ${isMe}`;
      
      // Inline styles for structural layout
      row.style.display = "flex";
      row.style.justifyContent = "space-between";
      row.style.alignItems = "center";
      row.style.padding = "15px";
      row.style.borderBottom = "1px solid rgba(255,255,255,0.05)";
      
      if (isMe) {
        row.style.background = "rgba(0, 245, 255, 0.1)";
        row.style.borderLeft = "4px solid #00f5ff";
      }

      row.innerHTML = `
        <span style="flex:1; font-weight:bold; color:#8892b0;">#${rank}</span>
        <span style="flex:2; font-weight:600;">${picHtml} ${entry.userId}</span>
        <span style="flex:1; text-align:right; color:#00f5ff; font-weight:bold;">${entry.score}</span>
      `;
      
      tbody.appendChild(row);
    });
    
  } catch (err) {
    console.error("Failed to load leaderboard:", err);
  }
}

// Call leaderboard on DOM Load if it exists
document.addEventListener("DOMContentLoaded", () => {
  if (document.getElementById("tbody")) {
    loadLeaderboard();
  }
});