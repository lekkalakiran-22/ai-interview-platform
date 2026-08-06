const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");
const upload = require("../middleware/upload");

const {
  updateProfile,
  uploadProfileImage,
} = require("../controllers/profileController");

router.put("/", protect, updateProfile);

router.post(
  "/upload",
  protect,
  upload.single("image"),
  uploadProfileImage
);

module.exports = router;