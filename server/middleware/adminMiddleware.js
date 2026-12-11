const jwt = require("jsonwebtoken");
const User = require("../models/user");

const adminOnly = async (req, res, next) => {
  try {
    // If req.user is already attached by authMiddleware
    if (req.user) {
      if (!req.user.isAdmin || req.user.isDemo) {
        return res.status(403).json({
          success: false,
          message: "Access denied. Admin privileges required.",
        });
      }
      return next();
    }

    // Fallback: check authorization header if protect was not chained
    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith("Bearer")
    ) {
      const token = req.headers.authorization.split(" ")[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id).select("-password");

      if (!user) {
        return res.status(401).json({
          success: false,
          message: "User not found",
        });
      }

      if (!user.isAdmin || user.isDemo) {
        return res.status(403).json({
          success: false,
          message: "Access denied. Admin privileges required.",
        });
      }

      req.user = user;
      return next();
    }

    return res.status(401).json({
      success: false,
      message: "Authentication required",
    });
  } catch (err) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token",
    });
  }
};

module.exports = adminOnly;