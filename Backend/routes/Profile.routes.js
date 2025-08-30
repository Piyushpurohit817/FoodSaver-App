const express = require("express");
const router = express.Router();
const authmiddleware = require("../middleware/Auth.middleware");
const getprofile = require("../controllers/Profile.controller");

router.get("/", authmiddleware, getprofile);

module.exports = router;
