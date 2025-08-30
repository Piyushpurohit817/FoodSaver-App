const express = require("express");
const router = express.Router();
const authmiddleware = require("../middleware/Auth.middleware");
const { addtocart, updatequantity, removefromcart, getcart } = require("../controllers/Cart.controller");

router.get("/",authmiddleware,getcart);

router.post("/add-to-cart/:donationId",authmiddleware,addtocart)

router.post("/remove/:itemId",authmiddleware,removefromcart)

router.post("/update-quantity",authmiddleware,updatequantity)


module.exports = router