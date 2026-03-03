const express = require("express");
const app = express();

app.use(express.json());

const gameRoutes = require("./routes/gameRoutes");

app.use("/api/game", gameRoutes);

module.exports = app;
