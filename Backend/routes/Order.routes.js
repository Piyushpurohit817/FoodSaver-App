const express = require("express");
const router = express.Router();
const getorder = require('../controllers/Order.controller')

router.get("/",getorder)

module.exports = router