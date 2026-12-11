const DEFAULT_PRODUCTION_ORIGINS = [
  "https://ai-interview-platform-smoky-pi.vercel.app",
];

const DEV_ORIGINS = [
  "http://localhost:5173",
  "http://localhost:5174",
  "http://localhost:3000",
  "http://127.0.0.1:5173",
  "http://127.0.0.1:5174",
];

function getAllowedOrigins() {
  const configuredOrigins = (process.env.CLIENT_URL || "")
    .split(",")
    .map((url) => url.trim().replace(/\/$/, ""))
    .filter(Boolean);

  const productionOrigins = [
    ...DEFAULT_PRODUCTION_ORIGINS,
    ...configuredOrigins,
  ];

  return [
    ...new Set(
      process.env.NODE_ENV === "production"
        ? productionOrigins
        : [...productionOrigins, ...DEV_ORIGINS]
    ),
  ];
}

const allowedOrigins = getAllowedOrigins();

const corsOptions = {
  origin: (origin, callback) => {
    // Allow server-to-server, curl, and requests without an Origin header
    if (!origin) return callback(null, true);
    const normalized = origin.replace(/\/$/, "");
    if (allowedOrigins.includes(normalized)) {
      return callback(null, true);
    }
    return callback(null, false);
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  optionsSuccessStatus: 204,
};

module.exports = {
  allowedOrigins,
  corsOptions,
};
