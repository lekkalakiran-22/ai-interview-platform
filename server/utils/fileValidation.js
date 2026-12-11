const crypto = require("crypto");
const fs = require("fs");
const path = require("path");

const PROFILE_IMAGE_RULES = {
  ".jpg": ["image/jpeg", "image/jpg", "image/pjpeg"],
  ".jpeg": ["image/jpeg", "image/jpg", "image/pjpeg"],
  ".png": ["image/png"],
};

const RESUME_FILE_RULES = {
  ".pdf": ["application/pdf"],
  ".doc": ["application/msword"],
  ".docx": [
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ],
};

function createUploadError(message, statusCode = 400) {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
}

function getValidatedExtension(originalName, rulesMap) {
  const safeBase = path.basename(String(originalName || "")).replace(/\0/g, "");
  const ext = path.extname(safeBase).toLowerCase();
  return Object.prototype.hasOwnProperty.call(rulesMap, ext) ? ext : null;
}

function generateSafeFilename(originalName, rulesMap, fallbackExt = "") {
  const ext = getValidatedExtension(originalName, rulesMap) || fallbackExt;
  return `${Date.now()}-${crypto.randomBytes(8).toString("hex")}${ext}`;
}

function validateFileFilter(file, rulesMap, invalidMessage) {
  const safeName = String(file?.originalname || "");
  if (!safeName || safeName.includes("\0")) {
    return { valid: false, error: createUploadError("Invalid filename.", 400) };
  }

  const ext = getValidatedExtension(safeName, rulesMap);
  if (!ext) {
    return { valid: false, error: createUploadError(invalidMessage, 400) };
  }

  const mime = String(file?.mimetype || "").toLowerCase();
  const allowedMimes = rulesMap[ext] || [];
  if (!allowedMimes.includes(mime)) {
    return { valid: false, error: createUploadError(invalidMessage, 400) };
  }

  return { valid: true, ext };
}

function readHeaderBytes(filePath, length = 16) {
  const fd = fs.openSync(filePath, "r");
  try {
    const buffer = Buffer.alloc(length);
    const bytesRead = fs.readSync(fd, buffer, 0, length, 0);
    return buffer.subarray(0, bytesRead);
  } finally {
    fs.closeSync(fd);
  }
}

function startsWithBytes(buffer, signature) {
  if (!buffer || buffer.length < signature.length) return false;
  for (let i = 0; i < signature.length; i += 1) {
    if (buffer[i] !== signature[i]) return false;
  }
  return true;
}

/**
 * Verifies file contents against known binary magic signatures so spoofed
 * MIME headers or renamed extensions are rejected on the server.
 */
function verifyFileMagicBytes(filePath, originalName) {
  const safeBase = path.basename(String(originalName || filePath || "")).toLowerCase();
  const ext = path.extname(safeBase);
  const header = readHeaderBytes(filePath, 16);

  if (ext === ".pdf") {
    return startsWithBytes(header, [0x25, 0x50, 0x44, 0x46, 0x2d]); // %PDF-
  }
  if (ext === ".docx") {
    return (
      startsWithBytes(header, [0x50, 0x4b, 0x03, 0x04]) ||
      startsWithBytes(header, [0x50, 0x4b, 0x05, 0x06])
    );
  }
  if (ext === ".doc") {
    return startsWithBytes(header, [
      0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1,
    ]);
  }
  if (ext === ".jpg" || ext === ".jpeg") {
    return startsWithBytes(header, [0xff, 0xd8, 0xff]);
  }
  if (ext === ".png") {
    return startsWithBytes(header, [
      0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
    ]);
  }

  return false;
}

/**
 * Safely deletes a single file only if its resolved path stays strictly
 * inside the expected base upload directory.
 */
function safeUnlinkInDir(baseDir, filePathOrName) {
  if (!baseDir || !filePathOrName) return false;

  const resolvedBase = path.resolve(baseDir);
  const candidate = path.isAbsolute(filePathOrName)
    ? path.resolve(filePathOrName)
    : path.resolve(resolvedBase, path.basename(String(filePathOrName)));

  if (!candidate.startsWith(resolvedBase + path.sep)) {
    return false;
  }

  if (fs.existsSync(candidate)) {
    try {
      fs.unlinkSync(candidate);
      return true;
    } catch {
      return false;
    }
  }

  return false;
}

module.exports = {
  PROFILE_IMAGE_RULES,
  RESUME_FILE_RULES,
  createUploadError,
  getValidatedExtension,
  generateSafeFilename,
  validateFileFilter,
  verifyFileMagicBytes,
  safeUnlinkInDir,
};
