const express = require("express");

const router = express.Router();

const {
  adminLogin,
  getDashboard,
  getUsers,
  blockUser,
  unblockUser,
  deleteUser,
  getAllInterviews,
  getInterviewById,
  deleteInterview,
  getAllResumes,
  getResumeById,
  deleteResume,
  getAnalytics,
  searchUsers,
  getUserDetails,
  getAdminProfile,
  updateAdminProfile,
  changePassword,
} = require("../controllers/adminController");
const protect = require("../middleware/authMiddleware");
const adminOnly = require("../middleware/adminMiddleware");

router.post("/login", adminLogin);
router.get(
  "/dashboard",
  protect,
  adminOnly,
  getDashboard
);
router.get(
  "/users",
  protect,
  adminOnly,
  getUsers
);
router.get(
  "/users/search",
  protect,
  adminOnly,
  searchUsers
);
router.delete(
  "/users/:id",
  protect,
  adminOnly,
  deleteUser
);

router.put(
  "/users/:id/block",
  protect,
  adminOnly,
  blockUser
);

router.put(
  "/users/:id/unblock",
  protect,
  adminOnly,
  unblockUser
);
router.get(
  "/interviews",
  protect,
  adminOnly,
  getAllInterviews
);

router.get(
  "/interviews/:id",
  protect,
  adminOnly,
  getInterviewById
);

router.delete(
  "/interviews/:id",
  protect,
  adminOnly,
  deleteInterview
);
router.get(
  "/resumes",
  protect,
  adminOnly,
  getAllResumes
);

router.get(
  "/resumes/:id",
  protect,
  adminOnly,
  getResumeById
);

router.delete(
  "/resumes/:id",
  protect,
  adminOnly,
  deleteResume
);
router.get(
  "/analytics",
  protect,
  adminOnly,
  getAnalytics
);
router.get(
  "/users/:id",
  protect,
  adminOnly,
  getUserDetails
);

router.get(
  "/profile",
  protect,
  adminOnly,
  getAdminProfile
);

router.put(
  "/profile",
  protect,
  adminOnly,
  updateAdminProfile
);

router.put(
  "/change-password",
  protect,
  adminOnly,
  changePassword
);
module.exports = router;