const express = require("express");
const router = express.Router();

const { signup, login, googleLogin } = require("../controllers/authController");
const upload = require("../middleware/uploadMiddleware");

router.post("/signup", upload.single("profilePic"), signup);
router.post("/login", login);
router.post("/google", googleLogin);

const authMiddleware = require("../middleware/authMiddleware.js");

const User = require("../models/User");

router.get("/profile", authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select("-password");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.json({
      message: "Protected route accessed",
      user: user
    });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;