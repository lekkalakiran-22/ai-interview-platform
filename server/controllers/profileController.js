const path = require("path");
const User = require("../models/user");
const {
  verifyFileMagicBytes,
  safeUnlinkInDir,
} = require("../utils/fileValidation");

const PROFILE_UPLOAD_DIR = path.join(__dirname, "../uploads/profile");

exports.getProfile = async (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.json({
      success: true,
      user: req.user,
    });
  } catch (err) {
    return next(err);
  }
};

exports.updateProfile = async (req, res, next) => {
  try {
    if (req.user?.isDemo) {
      return res.status(403).json({
        success: false,
        message: "Demo account profile settings are read-only.",
      });
    }

    const { name } = req.body;

    if (!name || typeof name !== "string" || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Name cannot be empty",
      });
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { name: name.trim() },
      { new: true, runValidators: true }
    ).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.json({
      success: true,
      user,
    });
  } catch (err) {
    return next(err);
  }
};

exports.uploadProfileImage = async (req, res, next) => {
  const uploadedFilePath = req.file?.path;
  let persisted = false;

  try {
    if (req.user?.isDemo) {
      safeUnlinkInDir(PROFILE_UPLOAD_DIR, uploadedFilePath);
      return res.status(403).json({
        success: false,
        message: "Demo account profile settings are read-only.",
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "No image uploaded",
      });
    }

    if (!verifyFileMagicBytes(uploadedFilePath, req.file.filename)) {
      safeUnlinkInDir(PROFILE_UPLOAD_DIR, uploadedFilePath);
      return res.status(400).json({
        success: false,
        message:
          "Invalid or corrupted image file. Please upload a valid JPG or PNG image.",
      });
    }

    const user = await User.findById(req.user._id);

    if (!user) {
      safeUnlinkInDir(PROFILE_UPLOAD_DIR, uploadedFilePath);
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const previousImage = user.profileImage;
    user.profileImage = req.file.filename;
    await user.save();
    persisted = true;

    // Clean up previous avatar after saving new one cleanly
    if (previousImage && previousImage !== req.file.filename) {
      safeUnlinkInDir(PROFILE_UPLOAD_DIR, previousImage);
    }

    const safeUser = await User.findById(req.user._id).select("-password");

    return res.json({
      success: true,
      image: user.profileImage,
      user: safeUser,
    });
  } catch (err) {
    if (!persisted && uploadedFilePath) {
      safeUnlinkInDir(PROFILE_UPLOAD_DIR, uploadedFilePath);
    }
    return next(err);
  }
};