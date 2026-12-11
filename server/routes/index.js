const express = require("express");
const router = express.Router();

const adminRoutes = require("./adminRoutes");
const authRoutes = require("./authRoutes");
const interviewRoutes = require("./interviewRoutes");
const evaluationRoutes = require("./evaluationRoutes");
const historyRoutes = require("./historyRoutes");
const dashboardRoutes = require("./dashboardRoutes");
const profileRoutes = require("./profileRoutes");
const resumeRoutes = require("./resumeRoutes");

router.use("/auth", authRoutes);
router.use("/admin", adminRoutes);
router.use("/interview", interviewRoutes);
router.use("/evaluation", evaluationRoutes);
router.use("/history", historyRoutes);
router.use("/dashboard", dashboardRoutes);
router.use("/profile", profileRoutes);
router.use("/resume", resumeRoutes);

module.exports = router;
