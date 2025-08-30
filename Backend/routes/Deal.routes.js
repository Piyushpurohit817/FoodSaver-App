const express = require("express");
const router = express.Router();
const { getDeals } = require("../controllers/Deals.controller");

router.get("/Deals", getDeals);

module.exports = router;
