const mongoose = require("mongoose");

const connectDB = mongoose
  .connect("mongodb://localhost:27017/FoodSaver")
  .then(() => console.log("Connected to MongoDB"))
  .catch((err) => console.log("Connection error:", err));

  module.exports = connectDB