const express = require("express");
const app = express();
const session = require("express-session");
const usermodel = require("./models/user.model");
const donormodel = require("./models/donor.model");
const path = require("path");
const bcrypt = require("bcrypt");
const upload = require("./multer");
const flash = require("connect-flash");
const axios = require("axios");
const jwt = require("jsonwebtoken");
const cookieParser = require("cookie-parser");
app.set("view engine", "ejs");
app.use(cookieParser());
app.use(express.static(path.join(__dirname, "public")));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(flash());
app.use(
  session({
    secret: "foodsaver-secret",
    resave: false,
    saveUninitialized: false,
  })
);

const CheckUser = (req, res, next) => {
  const token = req.cookies.token;
  if (!token) {
    req.flash("error", "Please Login first");
    return res.redirect("/Login");
  }
  try {
    const decoded = jwt.verify(token, "gupt");
    req.user = decoded;
    next();
  } catch (error) {
    req.flash("error", "Invalid or expired token. Please login again.");
    res.redirect("/login");
  }
};

app.get("/", (req, res) => {
  let user = null;
  const token = req.cookies.token;
  if (token) {
    try {
      user = jwt.verify(token, "gupt");
    } catch (error) {
      console.log("Invalid token: ", error.message);
    }
  }
  res.render("Index", {
    user,
    error: req.flash("error"),
    success: req.flash("success"),
  });
});

app.get("/Register", (req, res) => {
  res.render("Register", {
    error: req.flash("error"),
    formData: req.flash("formData")[0] || {},
    success: req.flash("success"),
  });
});

app.post("/Register", async (req, res) => {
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
      req.flash("error", "Password do not match");
      req.flash("formData", req.body);
      return res.redirect("/Register");
    }
    if (usertype === "business" && (!businessname || !businessaddress)) {
      req.flash(
        "error",
        "Business name and address are required for business acconts"
      );
      req.flash("formData", req.body);
      return res.redirect("/Register");
    }
    const existinguser = await usermodel.findOne({ email });
    if (existinguser) {
      req.flash("error", "A user with this email is already registered");
      req.flash("formData", req.body);
      return res.redirect("/Register");
    }
    if (password.length < 6) {
      req.flash("error", "Password must be 6 characters long");
      req.flash("formData", req.body);
      return res.redirect("/Register");
    }

    bcrypt.genSalt(10, function (err, salt) {
      bcrypt.hash(password, salt, async function (err, hash) {
        await usermodel.create({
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
    req.flash("success", "User Registered succesfully! Please Log in.");
    res.redirect("/Login");
  } catch (error) {
    console.log("Registration error", error);
    req.flash("error", "Server error please try again later");
    req.flash("formData", req.body);
    res.redirect("/Register");
  }
});

app.get("/Login", (req, res) => {
  res.render("Login", {
    error: req.flash("error"),
    success: req.flash("success"),
    formData: req.flash("formData")[0] || {},
  });
});

app.post("/Login", async (req, res) => {
  try {
    let { email, password } = req.body;
    const user = await usermodel.findOne({ email });
    if (!user) {
      req.flash("error", "No such user found");
      req.flash("formData", req.body);
      return res.redirect("/Login");
    }
    bcrypt.compare(password, user.password, function (err, result) {
      if (err) {
        req.flash("error", "Something went wrong");
        req.formData("formData", req.body);
        res.redirect("/Login");
      }
      if (!result) {
        req.flash("error", "Incorrect password");
        req.flash("formData", req.body);
        res.redirect("/Login");
      }

      const token = jwt.sign(
        { id: user._id, name: user.name, email: user.email },
        "gupt",
        { expiresIn: "1h" }
      );
      res.cookie("token", token, { htttpOnly: true, maxAge: 3600000 });
      req.flash("success", "Logged in");
      res.redirect("/");
    });
  } catch (error) {
    req.flash("error", "Something went wrong");
    req.flash("formData", req.body);
    res.redirect("/Login");
  }
});

app.get("/Profile", CheckUser, (req, res) => {
  try {
    const user = req.user;
    res.render("Profile", { user });
  } catch (error) {
    req.flash("error", "Something went wrong");
    res.redirect("/");
  }
});

app.get("/Order", async (req, res) => {
  let user = null;
  const token = req.cookies.token;
  if (token) {
    try {
      user = jwt.verify(token, "gupt");
    } catch (error) {
      console.log("Invalid token: ", error.message);
    }
  }

  try {
    const donations = await donormodel
      .find({})
      .populate("donorId", "name email");
    res.render("Order", {
      error: req.flash("error"),
      success: req.flash("success"),
      donations,
      user,
    });
  } catch (error) {
    console.log("Error fetching donations:", error.message);
    req.flash("error", "Failed to load donations");
    res.redirect("/Order");
  }
});

app.get("/Donate", (req, res) => {
  let user = null;
  const token = req.cookies.token;
  if (token) {
    try {
      user = jwt.verify(token, "gupt");
    } catch (error) {
      console.log("Invalid token: ", error.message);
    }
  }
  res.render("Donate", {
    error: req.flash("error"),
    success: req.flash("success"),
    user,
  });
});

app.post("/Donate", upload.array("images", 5), async (req, res) => {
  let user = null;
  const token = req.cookies.token;
  if (token) {
    try {
      user = jwt.verify(token, "gupt");
    } catch (error) {
      console.log("Invalid token:", error.message);
    }
  }
  const { itemname, quantity, expiryDate, expiryTime, price, address } =
    req.body;
  const images = req.files
    ? req.files.map((file) => `uploads/${file.filename}`)
    : [];

  if (!quantity || !address || !expiryDate || !expiryTime || !price) {
    req.flash("error", "Please fill in all required fields");
    return res.redirect("/Donate");
  }

  const expiry = new Date(`${expiryDate}T${expiryTime}`);
  if (isNaN(expiry) || expiry <= new Date()) {
    req.flash("error", "Expiry date and time must be in the future");
    return res.redirect("/Donate");
  }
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
      req.flash("error", "Invalid address");
      return res.redirect("/Donate");
    }
  } catch (error) {
    console.log("Geocoding error:", error.message);
    req.flash("error", "Failed to geocode address");
    return res.redirect("/Donate");
  }
  try {
    const donate = await donormodel.create({
      location: address,
      coordinates,
      foodDetails: {
        itemname,
        quantity,
        images,
        expirydate: expiry,
        price,
      },
      donorId: user ? user.id : null,
      createdAt: new Date(),
    });
    req.flash("success", "Donation submitted successfully!");
    return res.redirect("/Donate");
  } catch (error) {
    console.log(error);
    req.flash("error", "Failed to submit donation");
    return res.redirect("/Donate");
  }
});

app.listen(3000, () => {
  console.log("http://localhost:3000");
});
