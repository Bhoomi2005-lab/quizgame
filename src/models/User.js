const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  username: String,
  email: String,
  password: { type: String, required: false },
  googleId: { type: String, unique: true, sparse: true },
  profilePic: { type: String, default: "" }
});

module.exports = mongoose.model("User", userSchema);