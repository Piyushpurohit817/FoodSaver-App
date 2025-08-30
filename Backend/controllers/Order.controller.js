const Donor = require("../models/donor.model");
const jwt = require("jsonwebtoken");

const getorder = async (req, res) => {
  try {
    const donations = await Donor.find({}).populate("donorId", "name email");
    res.status(200).json(donations);
  } catch (error) {
    console.error("Error fetching donations:", error.message);
    res
      .status(500)
      .json({ message: "Failed to load donations due to server error" });
  }
};

module.exports = getorder;
