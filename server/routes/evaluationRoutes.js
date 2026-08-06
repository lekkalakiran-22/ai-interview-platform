const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");
const { evaluateInterview } = require("../controllers/evaluationController");

router.post("/", protect, evaluateInterview);

module.exports = router;