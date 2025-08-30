const mongoose = require("mongoose");

const CartSchema = new mongoose.Schema({
  userId: { type: mongoose.Types.ObjectId, ref: "User", required: true },
  items: [
    {
      donationId: { type: mongoose.Types.ObjectId, ref: "Donor" },
      quantity: { type: Number, default: 1, min: 1 },
    },
  ],
  updatedAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Cart", CartSchema);
