const express = require("express");
const router = express.Router();
const { login, register, logout} = require("../controllers/Auth.controller");

router.post("/Login", login);

router.post("/Register", register);

router.get("/Logout", logout);

module.exports = router;
