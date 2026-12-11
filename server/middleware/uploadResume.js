const multer = require("multer");
const path = require("path");
const fs = require("fs");
const {
  RESUME_FILE_RULES,
  generateSafeFilename,
  validateFileFilter,
} = require("../utils/fileValidation");

const uploadPath = path.join(__dirname, "../uploads/resumes");

if (!fs.existsSync(uploadPath)) {
  fs.mkdirSync(uploadPath, {
    recursive: true,
  });
}

const storage = multer.diskStorage({
  destination(req, file, cb) {
    cb(null, uploadPath);
  },

  filename(req, file, cb) {
    cb(null, generateSafeFilename(file.originalname, RESUME_FILE_RULES, ".pdf"));
  },
});

const fileFilter = (req, file, cb) => {
  const result = validateFileFilter(
    file,
    RESUME_FILE_RULES,
    "Only PDF, DOC, and DOCX files are allowed."
  );

  if (result.valid) {
    cb(null, true);
  } else {
    cb(result.error);
  }
};

module.exports = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB max
  },
  fileFilter,
});