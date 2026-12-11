const express = require("express");
const router = express.Router();

const upload = require("../middleware/uploadResume");
const protect = require("../middleware/authMiddleware");
const { aiLimiter } = require("../middleware/rateLimiter");
const { analyzeResume } = require("../controllers/resumeController");

router.post(
  "/analyze",
  protect,
  aiLimiter,
  upload.single("resume"),
  analyzeResume
);

module.exports = router;