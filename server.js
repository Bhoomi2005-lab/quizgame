const express = require("express");
const app = require("./src/app");

// static folders
app.use(express.static("public"));
app.use("/data", express.static("data"));

app.listen(3000, () => {
  console.log("Server running on port 3000");
});