const Cart = require("../models/cart.model");
const Donation = require("../models/donor.model");

const getcart = async (req, res) => {
  try {
    const cart = await Cart.findOne({ userId: req.user.id }).populate({
      path: "items.donationId",
      populate: { path: "donorId", select: "name" },
    });
    if (!cart) {
      return res.status(200).json({ cartItems: [], total: 0 });
    }
    const cartItems = cart.items
      .filter((item) => {
        item.donationId;
      })
      .map((item) => ({
        itemId: item.donationId._id,
        name: item.donationId.foodDetails.itemname,
        quantity: item.quantity,
        price: item.donationId.foodDetails.price,
        image: item.donationId.foodDetails.images[0],
        donorName: item.donationId.donorId
          ? item.donationId.donorId.name
          : "Anonymous",
      }));
    res.status(200).json({ cartItems });
  } catch (error) {
    console.error("Error fetching cart:", error.message);
    res.status(500).json({ message: "Failed to load cart" });
  }
};

const addtocart = async (req, res) => {
  try {
    const { donationId } = req.params;
    const donation = await Donation.findById(donationId);
    if (!donation) {
      return res.status(404).json({ message: "Donation not found" });
    }
    let cart = await Cart.findOne({ userId: req.user.id });
    if (!cart) {
      cart = await Cart.create({ userId: req.user.id, items: [] });
    }
    const existingItem = cart.items.find(
      (item) => item.donationId.toString() === donationId
    );
    if (existingItem) {
      existingItem.quantity += 1;
    } else {
      cart.items.push({ donationId, quantity: 1 });
    }
    await cart.save();
    res.status(200).json({ message: "Item added to cart" });
  } catch (error) {
    console.log("Error adding to cart:", error.message);
    res.status(500).json({ message: "Failed to add item to cart" });
  }
};

const removefromcart = async (req, res) => {
  try {
    const { itemId } = req.params;
    const cart = await Cart.findOne({ userId: req.user.id });
    if (!cart) {
      return res.status(404).json({ message: "Cart not found" });
    }
    cart.items = cart.items.filter(
      (item) => item.donationId.toString() !== itemId
    );
    await cart.save();
    res.status(200).json({ message: "Item removed from cart" });
  } catch (error) {
    console.error("Error removing item:", error.message);
    res.status(500).json({ message: "Failed to remove item from cart" });
  }
};

const updatequantity = async (req, res) => {
  try {
    const { itemId, action } = req.body;
    if (!itemId || !["increase", "decrease"].includes(action)) {
      return res.status(400).json({ message: "Invalid request body" });
    }
    const cart = await Cart.findOne({ userId: req.user.id });
    if (!cart) {
      return res.status(404).json({ message: "Cart not found" });
    }
    const item = cart.items.find(
      (item) => item.donationId.toString() === itemId
    );
    if (!item) {
      return res.status(404).json({ message: "Item not found in cart" });
    }
    if (action === "increase") {
      const donation = await Donation.findById(item.donationId);
      if (donation && item.quantity >= donation.foodDetails.quantity) {
        return res
          .status(400)
          .json({
            message: "Cannot add more than available donation quantity",
          });
      }
      item.quantity += 1;
    } else if (action === "decrease") {
      item.quantity = Math.max(1, item.quantity - 1);
    }
    await cart.save();
    res.status(200).json({ message: "Quantity updated successfully" });
  } catch (error) {
    console.error("Error updating quantity:", error.message);
    res.status(500).json({ message: "Failed to update item quantity" });
  }
};

module.exports = { getcart, addtocart, removefromcart, updatequantity };
