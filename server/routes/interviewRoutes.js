const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
  startInterview,
  saveInterview,
  getInterview,
  getUserInterviews,
  deleteInterview,
} = require("../controllers/interviewController");

router.post("/start", protect, startInterview);

router.post("/save", protect, saveInterview);

router.get("/", protect, getUserInterviews);

router.get("/:id", protect, getInterview);

router.delete("/:id", protect, deleteInterview);

module.exports = router;