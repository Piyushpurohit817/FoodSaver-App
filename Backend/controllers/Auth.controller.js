const User = require("../models/user.model");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const login = async (req, res) => {
  try {
    let { email, password } = req.body;
    if (!email || !password) {
      return res
        .status(400)
        .json({ message: "Please provide email and password" });
    }
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: "NO user found with this email" });
    }
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Incorrect password" });
    }
    const token = jwt.sign(
      { id: user._id, name: user.name, email: user.email },
      process.env.JWT_SECRET || "gupt",
      { expiresIn: "2h" }
    );
    return res.status(200).json({
      message: "Logged in successfully",
      token: token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    console.error("Login error", error);
    return res.status(500).json({ message: "Srver error during login" });
  }
};

const register = async (req, res) => {
  try {
    let {
      usertype,
      name,
      businessname,
      businessaddress,
      email,
      password,
      confirmpass,
    } = req.body;
    if (password != confirmpass) {
      return res.status(400).json({ message: "Passwords do not match" });
    }
    if (usertype === "business" && (!businessname || !businessaddress)) {
      return res.status(400).json({
        message: "Business name and address are required for business accounts",
      });
    }
    const existinguser = await User.findOne({ email });
    if (existinguser) {
      return res
        .status(409)
        .json({ message: "User with this email already exists" });
    }
    if (password.length < 6) {
      return res
        .status(400)
        .json({ message: "Password must be at least 6 characters long" });
    }

    bcrypt.genSalt(10, function (err, salt) {
      bcrypt.hash(password, salt, async function (err, hash) {
        await User.create({
          userType: usertype,
          name: name,
          businessName: usertype === "business" ? businessname : undefined,
          businessAddress:
            usertype === "business" ? businessaddress : undefined,
          email: email,
          password: hash,
        });
      });
    });
    return res.status(201).json({
      message: "User registered successfully! Please proceed to login.",
    });
  } catch (error) {
    console.log("Registration error", error);
    return res
      .status(500)
      .json({ message: "Server error please try again later" });
  }
};

const logout = async (req, res) => {
  res.status(200).json({ message: "Logged out successfully" });
};

module.exports = { login, register, logout };
