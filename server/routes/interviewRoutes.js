const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");
const { aiLimiter } = require("../middleware/rateLimiter");
const {
  validateStartInterview,
  validateSaveInterview,
  validateObjectIdParam,
} = require("../middleware/validators");

const {
  startInterview,
  saveInterview,
  getInterview,
  getUserInterviews,
  deleteInterview,
} = require("../controllers/interviewController");

router.post("/start", protect, aiLimiter, validateStartInterview, startInterview);

router.post("/save", protect, validateSaveInterview, saveInterview);

router.get("/", protect, getUserInterviews);

router.get("/:id", protect, validateObjectIdParam("id"), getInterview);

router.delete("/:id", protect, validateObjectIdParam("id"), deleteInterview);

module.exports = router;