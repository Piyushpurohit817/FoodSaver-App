const express = require("express");
const app = express();
const connectDB = require("./config/db.config");
const path = require("path");
const authroutes = require("./routes/Auth.routes");
const dealsroutes = require("./routes/Deal.routes");
const cartroutes = require("./routes/Cart.routes");
const donationroutes = require("./routes/Donation.routes");
const profileroutes = require("./routes/Profile.routes");
const orderroutes = require("./routes/Order.routes");
const Checkoutroutes = require("./routes/Checkout.routes");
const CheckUser = require("./middleware/Auth.middleware");
const jwt = require("jsonwebtoken");

app.set("view engine", "ejs");
app.use(require("cookie-parser")());
app.use(express.static(path.join(__dirname, "public")));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(require("connect-flash")());
app.use(
  require("express-session")({
    secret: "foodsaver-secret",
    resave: false,
    saveUninitialized: false,
  })
);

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

app.use("/auth", authroutes);
app.use("/Cart", cartroutes);
app.use("/Donate", donationroutes);
app.use("/Profile", profileroutes);
app.use("/Order", orderroutes);
app.use("/Checkout", Checkoutroutes);
app.use("/Deals", dealsroutes);

app.listen(3000, () => {
  console.log("http://localhost:3000");
});
