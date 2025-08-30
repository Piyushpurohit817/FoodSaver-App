const mongoose = require("mongoose");

const DonorSchema = new mongoose.Schema({
  location: {
    type: String,
    required: true,
  },
  coordinates: {
    type: [Number],
    index: "2dsphere",
  },
  foodDetails: {
    itemname: {
      type: String,
      required: true,
    },
    quantity: {
      type: Number,
      required: true,
      min: 1,
    },
    info: {
      type: String,
      required: true,
    },
    images: [
      {
        type: String,
      },
    ],
    expirydate: {
      type: Date,
      required: true,
    },
    price: {
      type: String,
      required: true,
    },
  },
  donorId: {
    type: mongoose.Types.ObjectId,
    ref: "User",
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("Donor", DonorSchema);
