const jwt = require("jsonwebtoken");
require("dotenv").config();

const CheckUser = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res
        .status(401)
        .json({ message: "Authentication token is required" });
    }
    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "gupt");
    req.user = decoded;
    next();
  } catch (error) {
    console.error("Authentication error:", error.message);
    if (error.name === "TokenExpiredError") {
      return res
        .status(401)
        .json({ message: "Your session has expired. Please login first" });
    }
    return res
      .status(401)
      .json({ message: "Invalid token. Please login again" });
  }
};

module.exports = CheckUser;
