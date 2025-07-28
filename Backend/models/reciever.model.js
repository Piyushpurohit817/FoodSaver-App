const mongoose = require("mongoose");
mongoose
  .connect("mongodb://localhost:27017/Reciever")
  .then(() => console.log("Connected to MongoDB"))
  .catch((err) => console.log("Connection error:", err));

const RecieverSchema = mongoose.Schema({
  location: {},
});
