const cartModel = require("../models/cart.model");
const orderModel = require("../models/Order.model");
const recieverModel = require("../models/reciever.model");
const axios = require("axios");

const getCheckout = async (req, res) => {
  try {
    const cart = await cartModel
      .findOne({ userId: req.user.id })
      .populate("items.donationId")
      .lean();

    if (!cart || !cart.items.length) {
      return res.status(404).json({ message: "Cart is empty." });
    }

    const subtotal = cart.items.reduce(
      (sum, item) =>
        sum +
        (parseFloat(item.donationId.foodDetails.price) || 0) * item.quantity,
      0
    );
    const deliveryFee = 40;
    const couponCode = req.session.coupon || "";
    const discount = couponCode === "SAVE20" ? subtotal * 0.2 : 0;
    const total = subtotal + deliveryFee - discount;

    res.status(200).json({
      cartItems: cart.items,
      subtotal,
      deliveryFee,
      discount,
      total,
      couponCode,
    });
  } catch (err) {
    console.error("Error while Checkout:", err);
    res.status(500).json({ message: "Error loading checkout data" });
  }
};

const applyCoupon = async (req, res) => {
  try {
    const { coupon } = req.body;
    const cart = await cartModel
      .findOne({ userId: req.user.id })
      .populate("items.donationId")
      .lean();
    if (!cart) return res.status(404).json({ message: "Cart not found" });

    const subtotal = cart.items.reduce(
      (sum, item) =>
        sum +
        (parseFloat(item.donationId.foodDetails.price) || 0) * item.quantity,
      0
    );
    const deliveryFee = 40.0;
    let discount = 0;
    let message = "";
    let couponCode = "";

    if (coupon === "SAVE20") {
      discount = subtotal * 0.2;
      message = "Coupon applied successfully!";
      couponCode = "SAVE20";
      req.session.coupon = "SAVE20";
    } else {
      message = "Invalid or no coupon provided.";
      delete req.session.coupon;
    }

    const total = subtotal + deliveryFee - discount;
    res
      .status(200)
      .json({ message, subtotal, deliveryFee, discount, total, couponCode });
  } catch (err) {
    console.error("Error applying coupon:", err);
    res.status(500).json({ message: "Error applying coupon" });
  }
};

const placeOrder = async (req, res) => {
  try {
    const { paymentMethod, address } = req.body;
    if (!paymentMethod || !address) {
      return res
        .status(400)
        .json({ message: "Please  provide address and payment method" });
    }
    const cart = await cartModel
      .findOne({ userId: req.user.id })
      .populate("items.donationId")
      .lean();
    if (!cart || !cart.items.length) {
      return res.status(400).json({ message: "!Cart is empty" });
    }
    const subtotal = cart.items.reduce(
      (sum, item) =>
        sum +
        (parseFloat(item.donationId.foodDetails.price) || 0) * item.quantity,
      0
    );
    const deliveryFee = deliveryOption === "standard" ? 40 : 80;
    const couponCode = req.session.coupon || "";
    const discount = couponCode === "SAVE20" ? subtotal * 0.2 : 0;
    const total = subtotal + deliveryFee - discount;

    const order = new orderModel({
      userId: req.user.id,
      items: cart.items.map((item) => ({
        donationId: item.donationId._id,
        quantity: item.quantity,
      })),
      deliveryOption: "standard",
      paymentMethod,
      subtotal,
      deliveryFee,
      discount,
      total,
      status: "pending",
    });
    await order.save();

    let coordinates = null;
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
        return res.status(400).json({ message: "Invalid address" });
      }
    } catch (error) {
      console.error("Geocoding error:", error.message);
      return res.status(500).json({ message: "Failed to geocode address" });
    }
    const receiver = new recieverModel({
      userId: req.user.id,
      orderId: order._id,
      location: address,
      coordinates,
    });
    await receiver.save();
    res
      .status(201)
      .json({ message: "Order placed successfully!", orderId: order._id });
  } catch (err) {
    console.error("Error placing order:", err);
    return res.status(500).json({ message: "Error placing order" });
  }
};

module.exports = { getCheckout, applyCoupon, placeOrder };
