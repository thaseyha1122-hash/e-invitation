import dotenv from "dotenv";

dotenv.config();

const db = {
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT) || 5432,
  name: process.env.DB_NAME || "evora_invite",
  user: process.env.DB_USER || "postgres",
  password: process.env.DB_PASSWORD || "",
  ssl: String(process.env.DB_SSL).toLowerCase() === "true",
};

function buildPostgresUrl(config) {
  const user = encodeURIComponent(config.user);
  const password = encodeURIComponent(config.password);
  const sslMode = config.ssl ? "require" : "disable";
  return `postgresql://${user}:${password}@${config.host}:${config.port}/${config.name}?schema=public&sslmode=${sslMode}`;
}

const computedDatabaseUrl = buildPostgresUrl(db);
if (!process.env.DATABASE_URL) {
  process.env.DATABASE_URL = computedDatabaseUrl;
}
if (!process.env.DIRECT_URL) {
  process.env.DIRECT_URL = process.env.DATABASE_URL;
}

const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || "development",
  frontendUrl: process.env.FRONTEND_URL || "http://localhost:5173",
  db,
  databaseUrl: process.env.DATABASE_URL,
  directUrl: process.env.DIRECT_URL,
  jwtSecret: process.env.JWT_SECRET || "dev-only-evora-secret-change-in-production",
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "7d",
  r2: {
    accountId: process.env.R2_ACCOUNT_ID || "",
    accessKeyId: process.env.R2_ACCESS_KEY_ID || "",
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY || "",
    bucketName: process.env.R2_BUCKET_NAME || "evora-invite-media",
    publicUrl: process.env.R2_PUBLIC_URL || "",
  },
  smtp: {
    host: process.env.SMTP_HOST || "",
    port: Number(process.env.SMTP_PORT) || 587,
    secure: String(process.env.SMTP_SECURE).toLowerCase() === "true",
    user: process.env.SMTP_USER || "",
    pass: process.env.SMTP_PASS || "",
    from: process.env.EMAIL_FROM || process.env.SMTP_USER || "no-reply@evorainvite.com",
  },
  google: {
    clientId: process.env.GOOGLE_CLIENT_ID || "",
  },
  telegram: {
    botToken: process.env.TELEGRAM_BOT_TOKEN || "",
    botUsername: process.env.TELEGRAM_BOT_USERNAME || "",
    authMaxAgeSeconds: Number(process.env.TELEGRAM_AUTH_MAX_AGE_SECONDS) || 86400,
  },
};

if (!process.env.DATABASE_URL && !process.env.DB_PASSWORD && env.nodeEnv === "production") {
  console.warn("[env] Warning: DATABASE_URL (or DB_PASSWORD) is not set in production.");
}

if (env.nodeEnv === "production" && env.jwtSecret === "dev-only-evora-secret-change-in-production") {
  console.error("[env] Error: JWT_SECRET must be set to a strong secret in production.");
  process.exit(1);
}

export default env;
