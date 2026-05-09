# QuizArena: Project Documentation & Viva Preparation

This document explains the architecture, features, and technical implementations of the **QuizArena** project. It is designed to help team members understand the codebase and prepare for the project viva.

---

## 1. Project Overview
**QuizArena** is a full-stack Web Application built using the MERN stack (MongoDB, Express, React/Vanilla JS, Node.js). It allows users to create an account, log in (via email or Google), and play Data Structures and Algorithms (DSA) quizzes. Their scores are tracked and displayed on a global leaderboard.

---

## 2. Web Pages Breakdown (6 Pages Total)
The project exceeds the minimum requirement of 5 web pages. Here is the breakdown:

1. **Auth Page (`index.html`)**: Contains both the **Login** and **Signup** panels. Users can upload a profile picture during signup or use Google Authentication.
2. **Dashboard / Home (`home.html`)**: The main landing page after login. It displays the user's profile information (fetched via JWT) and acts as the central hub.
3. **Topic Selection (`topics.html`)**: Users select which DSA topic they want to be quizzed on (Arrays, Stacks, Trees, etc.).
4. **Quiz Arena (`quiz.html`)**: The core game screen. It fetches questions from the backend, handles timers, checks answers, and updates player health.
5. **Result Screen (`result.html`)**: Shown when a player runs out of health or finishes questions. It displays the final score with animations and gives dynamic feedback.
6. **Leaderboard (`leaderboard.html`)**: A ranking table that fetches all users' highest scores from the backend and displays them alongside their profile pictures and ranks.

---

## 3. Core Requirements Met

### Signup & Profile Picture Upload
- The signup form uses `multipart/form-data` to handle file uploads.
- The Node.js backend uses **Multer** middleware to accept the image file, save it locally to an `uploads/` folder, and store the path string in the MongoDB database.

### Data Storage: MongoDB
- The app uses **MongoDB** (via Mongoose) as its primary database.
- The `User` model stores: `username`, `email`, `password` (hashed), `profilePic` (URL/path), and `googleId`.
- Quiz questions and temporary session states are managed using JSON files on the backend (`questions/`, `sessions.json`, `leaderboard.json`) for high-speed read/write during gameplay.

---

## 4. Security Features

### JWT Authentication (JSON Web Tokens)
- **How it works:** When a user logs in or signs up, the backend generates a JWT (signed with a secret key) and sends it to the frontend.
- **Storage:** The frontend stores this token in the browser's `localStorage`.
- **Authorization:** Whenever the frontend needs protected data (like fetching the user's profile on the Home screen), it attaches this JWT to the `Authorization: Bearer <token>` header. The backend's `authMiddleware` verifies the token before sending data back.

### Login by Google Account
- **Frontend:** Uses **Google Identity Services** (HTML API). It renders the official Google button. When clicked, Google handles the popup and returns a secure Google JWT credential.
- **Backend:** The frontend sends Google's credential to our `/api/auth/google` route. We use the `google-auth-library` to officially verify the token with Google's servers. 
- **Database Logic:** We extract the user's email, name, and profile picture from Google. If the email exists in our DB, we log them in. If it's a new email, we automatically create a new MongoDB User record without requiring a password, and then log them in.

### Password Hashing
- User passwords are NEVER stored in plain text. The backend uses **bcryptjs** to hash the password before saving it to MongoDB. When logging in, `bcrypt.compare` checks the hashes.

---
---

## 🎓 Viva Preparation Guide (Common Q&A)

Here are the most likely questions teachers will ask you during the Viva, and how you should answer them:

### Q1: How did you implement user authentication?
**Answer:** "We used JSON Web Tokens (JWT). When a user provides valid credentials, the Express backend generates a JWT and sends it to the frontend, which stores it in `localStorage`. For any protected route, like loading the user's profile, the frontend sends the token back in the Authorization header. Our backend middleware verifies the token to ensure the user is legitimate."

### Q2: How does the Google Login work without a password?
**Answer:** "We integrated Google Identity Services. The frontend gets a credential token directly from Google. We send that token to our backend, where we use the `google-auth-library` to verify it. Since Google has already authenticated the user, we just check if their email is in our MongoDB database. If it is, we issue our own app's JWT. If not, we create a new user profile using their Google name and picture, making the `password` field optional in our Mongoose schema."

### Q3: How do you handle Profile Picture uploads?
**Answer:** "We use a Node.js middleware library called **Multer**. On the frontend, the form data is sent as `multipart/form-data`. Multer catches the file before it hits our route controller, saves the actual image file to an `uploads` directory, and adds the file information to the `req` object. We then save the file's path into the user's MongoDB document."

### Q4: Why did you choose MongoDB for data storage?
**Answer:** "MongoDB is a NoSQL database that pairs perfectly with Node.js because it stores data in a JSON-like format (BSON). Since our application relies heavily on JSON (for questions, configurations, and API responses), using Mongoose to interact with MongoDB made the data flow seamless and flexible."

### Q5: How is the Leaderboard populated?
**Answer:** "When a game ends, the backend saves the user's final score to a leaderboard data file. When a user visits the Leaderboard page, the frontend calls the `/api/game/leaderboard` route. The backend reads the top scores, sorts them, queries MongoDB to grab each user's profile picture based on their username, and sends a combined array back to the frontend to render dynamically."

### Q6: How do you protect user passwords?
**Answer:** "We use the `bcryptjs` library. Before saving a new user to MongoDB, we generate a 'salt' and hash the password. If a hacker were to access the database, they would only see the hash, not the real password. During login, we hash the provided password and compare it to the stored hash."

---

## 💻 Basic Code-Related Viva Questions

Your examiner might point to specific lines of code and ask what they do. Here are the most common ones:

### 1. What does `require('dotenv').config()` do?
**Answer:** It loads our environment variables from the `.env` file into `process.env`. This keeps sensitive data (like our MongoDB URL, JWT Secret, and Google Client ID) hidden from the source code.

### 2. What does `app.use(express.json())` do?
**Answer:** It is a built-in middleware function in Express. It parses incoming API requests that have JSON payloads (like when the frontend sends username/password during login) so we can easily read that data using `req.body`.

### 3. What does `mongoose.connect(process.env.MONGO_URI)` do?
**Answer:** This line connects our Node.js server to our MongoDB database cluster using the Mongoose library.

### 4. What does `const router = express.Router()` do?
**Answer:** It creates a modular, mini Express application that only handles routing. We use it to separate our authentication routes (`/api/auth/...`) from our game routes (`/api/game/...`) to keep our codebase organized.

### 5. What does `localStorage.setItem("token", data.token)` do on the frontend?
**Answer:** `localStorage` is a feature built into the web browser. This line saves the JWT we get from the backend so the user stays logged in even if they refresh the page or close the browser tab.

### 6. What does `async / await` do? (e.g. `await fetch(...)`)
**Answer:** It handles asynchronous operations (like waiting for the server to send back data). Instead of the code continuing to run before the data arrives, `await` tells JavaScript to pause exactly on that line until the `fetch` request finishes grabbing the data.

### 7. What is `req.body` and `req.file`?
**Answer:** 
- `req.body` contains the text data sent by the user (like their email or password). 
- `req.file` is created by our **Multer** middleware and contains the actual profile picture file uploaded by the user during signup.

### 8. What does `const userSchema = new mongoose.Schema({...})` do?
**Answer:** It defines the structure of our database documents. It tells MongoDB exactly what fields a User is allowed to have (username, email, password) and what type of data they are (String, Boolean, etc.).
