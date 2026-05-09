const express = require("express");
const cors = require("cors");

const connectDB = require("./config/db");

const app = express();   
// Middleware
app.use(cors());         
app.use(express.json());

// 🔥 Connect MongoDB
connectDB();

// Routes
const gameRoutes = require("./routes/gameRoutes");
const authRoutes = require("./routes/authRoutes");
const questionRoutes = require("./routes/questionRoutes");

app.use("/api/questions", questionRoutes);

app.use("/api/game", gameRoutes);
app.use("/api/auth", authRoutes);

// Serve frontend
app.use(express.static("frontend"));

module.exports = app;