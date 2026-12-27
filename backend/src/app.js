import cors from "cors";
import express from "express";
import rateLimit from "express-rate-limit";
import helmet from "helmet";
import morgan from "morgan";
import { testDatabaseConnection } from "./config/database.js";
import env from "./config/env.js";
import prisma from "./config/prisma.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";
import { getCached, setCached } from "./utils/cache.js";
import adminRoutes from "./routes/adminRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import eventRoutes from "./routes/eventRoutes.js";
import expenseRoutes from "./routes/expenseRoutes.js";
import giftRoutes from "./routes/giftRoutes.js";
import guestRoutes from "./routes/guestRoutes.js";
import invitationRoutes from "./routes/invitationRoutes.js";
import mediaRoutes from "./routes/mediaRoutes.js";
import paymentRoutes from "./routes/paymentRoutes.js";
import rsvpRoutes from "./routes/rsvpRoutes.js";
import subscriptionRoutes from "./routes/subscriptionRoutes.js";
import templateRoutes from "./routes/templateRoutes.js";
import userRoutes from "./routes/userRoutes.js";

const app = express();

app.use(helmet());
const vercelOrigins = [
  process.env.VERCEL_URL,
  process.env.VERCEL_PROJECT_PRODUCTION_URL,
]
  .filter(Boolean)
  .map((host) => `https://${host.replace(/^https?:\/\//, "").replace(/\/+$/, "")}`);

const allowedOrigins = [
  ...String(env.frontendUrl || "")
    .split(",")
    .map((o) => o.trim().replace(/\/+$/, ""))
    .filter(Boolean),
  ...vercelOrigins,
];

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      if (
        env.nodeEnv !== "production" &&
        /^https?:\/\/(localhost|127\.0\.0\.1|192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+)(:\d+)?$/.test(
          origin
        )
      ) {
        return callback(null, true);
      }
      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
  })
);

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
});

app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));
if (env.nodeEnv !== "test") {
  app.use(morgan("dev"));
}

app.get("/api/health", async (req, res) => {
  const db = await testDatabaseConnection();
  res.status(db.connected ? 200 : 503).json({
    success: db.connected,
    status: db.connected ? "ok" : "degraded",
    service: "evora-invite-api",
    database: db.connected ? "connected" : "disconnected",
  });
});

app.use("/api", apiLimiter);
app.get("/api/settings/public", async (req, res) => {
  const cacheKey = "public_site_settings";
  const cached = getCached(cacheKey);
  res.set("Cache-Control", "public, max-age=60, stale-while-revalidate=300");
  if (cached !== undefined) {
    return res.json({ success: true, data: cached });
  }
  try {
    const setting = await prisma.platformSetting.findUnique({ where: { key: "public_site" } });
    const data = setting?.valueJson || {};
    setCached(cacheKey, data, 60_000);
    return res.json({ success: true, data });
  } catch {
    return res.json({ success: true, data: {} });
  }
});
app.use("/api/auth", authLimiter, authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/templates", templateRoutes);
app.use("/api/invitations", invitationRoutes);
app.use("/api/guests", guestRoutes);
app.use("/api/rsvps", rsvpRoutes);
app.use("/api/gifts", giftRoutes);
app.use("/api/expenses", expenseRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/subscriptions", subscriptionRoutes);
app.use("/api/media", mediaRoutes);
app.use("/api/admin", adminRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
