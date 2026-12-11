const multer = require("multer");
const path = require("path");
const fs = require("fs");
const {
  PROFILE_IMAGE_RULES,
  generateSafeFilename,
  validateFileFilter,
} = require("../utils/fileValidation");

const uploadDir = path.join(__dirname, "../uploads/profile");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination(req, file, cb) {
    cb(null, uploadDir);
  },

  filename(req, file, cb) {
    cb(null, generateSafeFilename(file.originalname, PROFILE_IMAGE_RULES, ".jpg"));
  },
});

const upload = multer({
  storage,

  limits: {
    fileSize: 2 * 1024 * 1024, // 2MB max
  },

  fileFilter(req, file, cb) {
    const result = validateFileFilter(
      file,
      PROFILE_IMAGE_RULES,
      "Only JPG, JPEG, and PNG image files are allowed."
    );

    if (result.valid) {
      cb(null, true);
    } else {
      cb(result.error);
    }
  },
});

module.exports = upload;