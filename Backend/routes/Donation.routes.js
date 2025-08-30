const express = require("express");
const { createdonation } = require("../controllers/Donation.controller");
const upload = require("../utils/multer");
const authmiddleware = require("../middleware/Auth.middleware");
const router = express.Router();

router.post("/", authmiddleware, upload.array("images", 5), createdonation);

module.exports = router;
