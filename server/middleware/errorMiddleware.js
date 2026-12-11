function notFound(req, res) {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.originalUrl}`,
  });
}

function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  console.error("API Error:", err.message);

  if (err.type === "entity.parse.failed" || err instanceof SyntaxError) {
    return res.status(400).json({
      success: false,
      message: "Malformed JSON payload.",
    });
  }

  if (err.name === "MulterError") {
    const uploadMsg =
      err.code === "LIMIT_FILE_SIZE"
        ? "Uploaded file is too large. Please upload a smaller file."
        : `Upload error: ${err.message}`;
    return res.status(400).json({
      success: false,
      message: uploadMsg,
    });
  }

  if (err.name === "CastError") {
    return res.status(400).json({
      success: false,
      message: "Invalid resource identifier.",
    });
  }

  if (err.name === "ValidationError") {
    const firstMsg = Object.values(err.errors || {})[0]?.message;
    return res.status(400).json({
      success: false,
      message: firstMsg || "Validation failed.",
    });
  }

  if (err.code === 11000) {
    return res.status(409).json({
      success: false,
      message: "Resource already exists.",
    });
  }

  if (err.name === "JsonWebTokenError" || err.name === "TokenExpiredError") {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token",
    });
  }

  const statusCode = err.statusCode || err.status || 500;
  const safeMessage =
    statusCode >= 500 && process.env.NODE_ENV === "production"
      ? "Internal server error"
      : err.message || "Internal server error";

  return res.status(statusCode).json({
    success: false,
    message: safeMessage,
  });
}

module.exports = {
  notFound,
  errorHandler,
};
