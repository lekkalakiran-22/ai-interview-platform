const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");
const { aiLimiter } = require("../middleware/rateLimiter");
const {
  validateEvaluation,
  validatePracticeAnswer,
} = require("../middleware/validators");
const {
  evaluateInterview,
  evaluateSingleQuestion,
} = require("../controllers/evaluationController");

router.post("/", protect, aiLimiter, validateEvaluation, evaluateInterview);
router.post("/answer", protect, aiLimiter, validatePracticeAnswer, evaluateSingleQuestion);

module.exports = router;