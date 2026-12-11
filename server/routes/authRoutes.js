const express = require("express");
const router = express.Router();

const {
  register,
  login,
  demoLogin,
  getProfile,
} = require("../controllers/authController");

const protect = require("../middleware/authMiddleware");
const { authLimiter } = require("../middleware/rateLimiter");
const {
  validateRegister,
  validateLogin,
} = require("../middleware/validators");

router.post("/register", authLimiter, validateRegister, register);
router.post("/login", authLimiter, validateLogin, login);
router.post("/demo", authLimiter, demoLogin);
router.get("/profile", protect, getProfile);

module.exports = router;