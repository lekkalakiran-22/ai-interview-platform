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
const { authLimiter } = require("../middleware/rateLimiter");
const {
  validateLogin,
  validateAdminProfileUpdate,
  validateAdminChangePassword,
  validateAdminSearch,
  validateObjectIdParam,
} = require("../middleware/validators");

router.post("/login", authLimiter, validateLogin, adminLogin);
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
  validateAdminSearch,
  searchUsers
);
router.delete(
  "/users/:id",
  protect,
  adminOnly,
  validateObjectIdParam("id"),
  deleteUser
);

router.put(
  "/users/:id/block",
  protect,
  adminOnly,
  validateObjectIdParam("id"),
  blockUser
);

router.put(
  "/users/:id/unblock",
  protect,
  adminOnly,
  validateObjectIdParam("id"),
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
  validateObjectIdParam("id"),
  getInterviewById
);

router.delete(
  "/interviews/:id",
  protect,
  adminOnly,
  validateObjectIdParam("id"),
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
  validateObjectIdParam("id"),
  getResumeById
);

router.delete(
  "/resumes/:id",
  protect,
  adminOnly,
  validateObjectIdParam("id"),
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
  validateObjectIdParam("id"),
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
  validateAdminProfileUpdate,
  updateAdminProfile
);

router.put(
  "/change-password",
  protect,
  adminOnly,
  validateAdminChangePassword,
  changePassword
);
module.exports = router;