function parseAllowedOrigins(clientUrl) {
  return String(clientUrl || "")
    .split(",")
    .map((s) => s.trim().replace(/\/+$/, ""))
    .filter(Boolean);
}

function buildCorsOptions(env = process.env) {
  const allowedOrigins = parseAllowedOrigins(env.CLIENT_URL);
  if (env.NODE_ENV === "production" && allowedOrigins.length === 0) {
    throw new Error("CLIENT_URL must be set in production");
  }

  return {
    origin:
      allowedOrigins.length > 0
        ? (origin, callback) => {
            // Allow requests with no Origin header (health checks, curl, server-to-server).
            if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
            return callback(null, false);
          }
        : true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  };
}

module.exports = { parseAllowedOrigins, buildCorsOptions };
