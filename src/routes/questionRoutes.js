const express = require("express");
const router = express.Router();

const fs = require("fs");
const path = require("path");

router.get("/:topic", (req, res) => {

  const topic = req.params.topic;

  // ✅ IMPORTANT FIX
  const filePath = path.join(__dirname, "../../data/questions", `${topic}.json`);

  console.log("📂 FILE PATH:", filePath);

  try {
    const data = fs.readFileSync(filePath, "utf-8");

    res.json(JSON.parse(data));

  } catch (err) {
    console.error("❌ ERROR:", err.message);

    res.status(404).json({
      message: "Questions not found",
      triedPath: filePath
    });
  }

});

module.exports = router;