const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    console.log("ENV:", process.env.MONGO_URI); // 👈 DEBUG

    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB Connected 🚀");
  } catch (error) {
    console.error("DB Error:", error);
    process.exit(1);
  }
};

module.exports = connectDB;