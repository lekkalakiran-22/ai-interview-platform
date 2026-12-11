const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");
const upload = require("../middleware/upload");
const { validateProfileUpdate } = require("../middleware/validators");

const {
  getProfile,
  updateProfile,
  uploadProfileImage,
} = require("../controllers/profileController");

router.get("/", protect, getProfile);
router.put("/", protect, validateProfileUpdate, updateProfile);

router.post(
  "/upload",
  protect,
  upload.single("image"),
  uploadProfileImage
);

module.exports = router;