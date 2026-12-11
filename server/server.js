const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const path = require("path");

const { validateEnv } = require("./config/env");
const connectDB = require("./config/db");
const { corsOptions } = require("./config/cors");
const { apiLimiter } = require("./middleware/rateLimiter");
const { sanitizeRequestBody } = require("./middleware/sanitize");
const { notFound, errorHandler } = require("./middleware/errorMiddleware");
const apiRoutes = require("./routes");

validateEnv();
connectDB();

const app = express();

// Trust first proxy (Render/Vercel) for accurate IP rate limiting
app.set("trust proxy", 1);

// Security HTTP headers (allow cross-origin loading of uploaded profile images)
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
  })
);

app.use(cors(corsOptions));

// Enforce payload limits and Express 5-safe NoSQL/prototype sanitization
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));
app.use(sanitizeRequestBody);

app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "AI Interview Platform API Running",
  });
});

// Mount API routes with general rate limiting
app.use("/api", apiLimiter, apiRoutes);

// Centralized 404 & error handling (must remain after all routes)
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

module.exports = app;