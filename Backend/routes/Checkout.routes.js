const express = require("express");
const { getCheckout, applyCoupon, placeOrder } = require("../controllers/Checkout.controller");
const Checkuser = require("../middleware/Auth.middleware");
const router = express.Router();

router.get("/", Checkuser, getCheckout);
router.post("/apply-coupon",Checkuser, applyCoupon)
router.post("/checkout", Checkuser, placeOrder);

module.exports = router;