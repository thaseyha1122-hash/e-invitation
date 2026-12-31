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
    clientId: process.env.TELEGRAM_CLIENT_ID || "",
    clientSecret: process.env.TELEGRAM_CLIENT_SECRET || "",
    redirectUri: process.env.TELEGRAM_REDIRECT_URI || "",
    issuer: process.env.TELEGRAM_OIDC_ISSUER || "https://oauth.telegram.org",
    authMaxAgeSeconds: Number(process.env.TELEGRAM_AUTH_MAX_AGE_SECONDS) || 86400,
  },
  bakong: {
    baseUrl: (process.env.BAKONG_API_BASE_URL || "https://api-bakong.nbc.gov.kh").replace(/\/+$/, ""),
    apiToken: process.env.BAKONG_API_TOKEN || "",
    accountId: process.env.BAKONG_ACCOUNT_ID || "",
    merchantName: process.env.BAKONG_MERCHANT_NAME || "Likhit Digital",
    merchantCity: process.env.BAKONG_MERCHANT_CITY || "Phnom Penh",
    currency: (process.env.BAKONG_CURRENCY || "USD").toUpperCase() === "KHR" ? "KHR" : "USD",
    environment: (process.env.BAKONG_ENVIRONMENT || "sandbox").toLowerCase(),
    qrTtlMinutes: Math.max(5, Math.min(60, Number(process.env.BAKONG_QR_TTL_MINUTES) || 15)),
    webhookSecret: process.env.BAKONG_WEBHOOK_SECRET || "",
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
