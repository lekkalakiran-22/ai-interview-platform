const dotenv = require("dotenv");

dotenv.config();

/**
 * Validates required runtime environment variables on startup without
 * exposing any secret values in logs or error messages.
 */
function validateEnv() {
  const requiredEnvVars = ["MONGO_URI", "JWT_SECRET"];
  const missingEnvVars = requiredEnvVars.filter((key) => !process.env[key]);

  if (missingEnvVars.length > 0) {
    console.error(
      `Fatal configuration error: missing required environment variable(s): ${missingEnvVars.join(", ")}`
    );
    process.exit(1);
  }

  if (!process.env.GROQ_API_KEY) {
    console.warn(
      "Configuration notice: GROQ_API_KEY is not set; AI endpoints will return 503."
    );
  }
}

module.exports = {
  validateEnv,
};
