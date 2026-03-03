const express = require("express");
const app = express();

app.use(express.json());

const gameRoutes = require("./routes/gameRoutes");

app.use("/api/game", gameRoutes);
app.use(express.static("public")); //rhis allows frontend files to be served

module.exports = app;
