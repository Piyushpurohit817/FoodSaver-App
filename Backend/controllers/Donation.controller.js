const Donor = require("../models/donor.model");
const axios = require("axios");

const createdonation = async (req, res) => {
  try {
    const user = req.user;
    const { itemname, quantity, expiryDate, expiryTime, price, address, info } =
      req.body;
    const images = req.files
      ? req.files.map((file) => `uploads/${file.filename}`)
      : [];

    if (
      !itemname ||
      !quantity ||
      !address ||
      !expiryDate ||
      !expiryTime ||
      !price ||
      !info
    ) {
      return res
        .status(400)
        .json({ message: "Please fill in all required fields" });
    }

    const expiry = new Date(`${expiryDate}T${expiryTime}:00`);
    const now = new Date();
    if (isNaN(expiry)) {
      return res
        .status(400)
        .json({ message: "Expiry date and time must be valid" });
    }
    const isSameDay = expiry.toDateString() === now.toDateString();
    if (isSameDay && expiry <= now) {
      return res.status(400).json({
        message: "Expiry time must be later than current time for today",
      });
    } else if (!isSameDay && expiry <= now) {
      return res
        .status(400)
        .json({ message: "Expiry date must be later than current date" });
    }
    let coordinates;
    try {
      const response = await axios.get(
        "https://api.opencagedata.com/geocode/v1/json",
        {
          params: {
            q: address,
            key: "b35a11a0a0274a0ab1ba383badec6e15",
            limit: 1,
          },
        }
      );
      if (response.data.results.length > 0) {
        const { lat, lng } = response.data.results[0].geometry;
        coordinates = [lng, lat];
      } else {
        return res
          .status(400)
          .json({ message: "Could not find coordinates for the address" });
      }
    } catch (error) {
      console.error("Geocoding error:", error.message);
      return res.status(500).json({ message: "Failed to geocode address" });
    }
    const donate = await Donor.create({
      location: address,
      coordinates,
      foodDetails: {
        itemname,
        quantity: parseInt(quantity),
        info,
        images,
        expirydate: expiry,
        price: parseFloat(price),
      },
      donorId: user.id,
      createdAt: new Date(),
    });
    return res
      .status(201)
      .json({ message: "Donation submitted successfully!" });
  } catch (error) {
    console.error("Donation creation error ", error.message);
    res.status(500).json({ message: "Failed to create donation" });
  }
};

module.exports = { createdonation };
