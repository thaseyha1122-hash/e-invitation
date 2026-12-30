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
import {
  buildGreetingMetadata,
  renderGreetingOgHtml,
  renderGreetingOgImageSvg,
} from "./utils/greetingOg.js";
import adminRoutes from "./routes/adminRoutes.js";
import analyticsRoutes from "./routes/analyticsRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import eventRoutes from "./routes/eventRoutes.js";
import expenseRoutes from "./routes/expenseRoutes.js";
import giftRoutes from "./routes/giftRoutes.js";
import guestRoutes from "./routes/guestRoutes.js";
import greetingRoutes from "./routes/greetingRoutes.js";
import invitationRoutes from "./routes/invitationRoutes.js";
import mediaRoutes from "./routes/mediaRoutes.js";
import paymentRoutes from "./routes/paymentRoutes.js";
import pricingRoutes from "./routes/pricingRoutes.js";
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
app.use("/api/greetings", greetingRoutes);
app.use("/api/rsvps", rsvpRoutes);
app.use("/api/gifts", giftRoutes);
app.use("/api/expenses", expenseRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/pricing", pricingRoutes);
app.use("/api/subscriptions", subscriptionRoutes);
app.use("/api/media", mediaRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use("/api/admin", adminRoutes);

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function renderOgHtml({ title, description, imageUrl, canonicalUrl }) {
  const safeTitle = escapeHtml(title);
  const safeDesc = escapeHtml(description);
  const safeImg = escapeHtml(imageUrl);
  const safeUrl = escapeHtml(canonicalUrl);
  return `<!doctype html>
<html lang="km">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${safeTitle}</title>
  <meta name="description" content="${safeDesc}" />
  <meta property="og:type" content="website" />
  <meta property="og:title" content="${safeTitle}" />
  <meta property="og:description" content="${safeDesc}" />
  ${safeUrl ? `<meta property="og:url" content="${safeUrl}" />` : ""}
  ${safeImg ? `<meta property="og:image" content="${safeImg}" />` : ""}
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${safeTitle}" />
  <meta name="twitter:description" content="${safeDesc}" />
  ${safeImg ? `<meta name="twitter:image" content="${safeImg}" />` : ""}
  ${safeUrl ? `<meta http-equiv="refresh" content="0;url=${safeUrl}" />` : ""}
</head>
<body>
  <p><a href="${safeUrl || "/"}">${safeTitle}</a></p>
</body>
</html>`;
}

app.get(["/api/og/invite/:token", "/invite/:token"], async (req, res) => {
  const token = String(req.params.token || "").trim();
  const origin = `${req.protocol}://${req.get("host")}`;
  const canonicalUrl = `${origin}/invite/${encodeURIComponent(token)}`;
  try {
    const guest = await prisma.guest.findUnique({ where: { inviteCode: token } });
    if (!guest) {
      return res.status(404).send(
        renderOgHtml({
          title: "LIKHiT DIGITAL — Digital Invitation",
          description: "Open your personalized digital invitation.",
          canonicalUrl,
        })
      );
    }
    const invitation = await prisma.invitation.findUnique({
      where: { eventId: guest.eventId },
      include: {
        template: { select: { coverImageUrl: true } },
        event: {
          select: {
            title: true,
            titleKm: true,
            eventDate: true,
            venueName: true,
            media: { where: { purpose: "COVER" }, select: { url: true }, take: 1 },
          },
        },
      },
    });
    const custom = invitation?.customDataJson || {};
    const eventTitle =
      custom.coupleKm ||
      invitation?.event?.titleKm ||
      custom.coupleEn ||
      invitation?.event?.title ||
      "Digital Invitation";
    const imageUrl =
      custom.ticketPreviewUrls?.[token] ||
      custom.ticketPreviewImageUrl ||
      custom.ticketCoverImageUrl ||
      custom.coverImageUrl ||
      invitation?.event?.media?.[0]?.url ||
      invitation?.template?.coverImageUrl ||
      "";
    const title = `សូមគោរពអញ្ជើញ ${guest.fullName} — ${eventTitle}`;
    const descParts = [
      invitation?.event?.eventDate
        ? new Date(invitation.event.eventDate).toLocaleDateString("en-US", {
            weekday: "long",
            month: "long",
            day: "numeric",
            year: "numeric",
          })
        : "",
      invitation?.event?.venueName || "",
      "Open your digital invitation & RSVP",
    ].filter(Boolean);

    res.set("Content-Type", "text/html; charset=utf-8");
    res.set("Cache-Control", "public, max-age=300, s-maxage=600");
    return res.send(
      renderOgHtml({
        title,
        description: descParts.join(" · "),
        imageUrl,
        canonicalUrl,
      })
    );
  } catch {
    res.set("Content-Type", "text/html; charset=utf-8");
    return res.send(
      renderOgHtml({
        title: "LIKHiT DIGITAL — Digital Invitation",
        description: "Open your personalized digital invitation.",
        canonicalUrl,
      })
    );
  }
});

app.get(["/api/og/i/:slug", "/i/:slug"], async (req, res) => {
  const slug = String(req.params.slug || "").trim();
  const origin = `${req.protocol}://${req.get("host")}`;
  const canonicalUrl = `${origin}/i/${encodeURIComponent(slug)}`;
  try {
    const invitation = await prisma.invitation.findUnique({
      where: { slug },
      include: {
        template: { select: { coverImageUrl: true } },
        event: {
          select: {
            title: true,
            titleKm: true,
            eventDate: true,
            venueName: true,
            media: { where: { purpose: "COVER" }, select: { url: true }, take: 1 },
          },
        },
      },
    });
    const custom = invitation?.customDataJson || {};
    const title =
      custom.coupleKm ||
      invitation?.event?.titleKm ||
      custom.coupleEn ||
      invitation?.event?.title ||
      "LIKHiT DIGITAL — Digital Invitation";
    const imageUrl =
      custom.ticketPreviewImageUrl ||
      custom.ticketCoverImageUrl ||
      custom.coverImageUrl ||
      invitation?.event?.media?.[0]?.url ||
      invitation?.template?.coverImageUrl ||
      "";
    const descParts = [
      invitation?.event?.eventDate
        ? new Date(invitation.event.eventDate).toLocaleDateString("en-US", {
            weekday: "long",
            month: "long",
            day: "numeric",
            year: "numeric",
          })
        : "",
      invitation?.event?.venueName || "",
      "Digital invitation & RSVP by LIKHiT DIGITAL",
    ].filter(Boolean);

    res.set("Content-Type", "text/html; charset=utf-8");
    res.set("Cache-Control", "public, max-age=300, s-maxage=600");
    return res.send(
      renderOgHtml({
        title,
        description: descParts.join(" · "),
        imageUrl,
        canonicalUrl,
      })
    );
  } catch {
    res.set("Content-Type", "text/html; charset=utf-8");
    return res.send(
      renderOgHtml({
        title: "LIKHiT DIGITAL — Digital Invitation",
        description: "Open this digital invitation & RSVP.",
        canonicalUrl,
      })
    );
  }
});

// Dynamic 1200x630 themed SVG preview image for New Year 2027 greetings
app.get("/api/og/greeting/:slug/image.svg", async (req, res) => {
  const slug = String(req.params.slug || "").trim().toLowerCase();
  if (!slug || !/^[a-z0-9-]{3,80}$/.test(slug)) {
    res.set("Content-Type", "image/svg+xml; charset=utf-8");
    return res.status(400).send(renderGreetingOgImageSvg(null));
  }
  try {
    const record = await prisma.platformSetting.findUnique({
      where: { key: `ny2027_greeting:${slug}` },
      select: { valueJson: true },
    });
    const greeting = record?.valueJson || null;
    res.set("Content-Type", "image/svg+xml; charset=utf-8");
    res.set("Cache-Control", greeting ? "public, max-age=3600, s-maxage=86400" : "no-store");
    return res.status(greeting ? 200 : 404).send(renderGreetingOgImageSvg(greeting));
  } catch {
    res.set("Content-Type", "image/svg+xml; charset=utf-8");
    return res.status(500).send(renderGreetingOgImageSvg(null));
  }
});

// Server-rendered SEO / Open Graph metadata for New Year 2027 greetings
app.get(["/api/og/greeting/:slug", "/greeting/:slug", "/new-year/:slug"], async (req, res) => {
  const slug = String(req.params.slug || "").trim().toLowerCase();
  const primaryFrontend = String(env.frontendUrl || "https://likhitdigital.vercel.app")
    .split(",")[0]
    .trim()
    .replace(/\/+$/, "");
  const siteUrl = primaryFrontend || "https://likhitdigital.vercel.app";

  if (!slug || !/^[a-z0-9-]{3,80}$/.test(slug)) {
    const meta = buildGreetingMetadata(null, { siteUrl, slug });
    res.set("Content-Type", "text/html; charset=utf-8");
    return res.status(404).send(renderGreetingOgHtml(meta));
  }

  try {
    const record = await prisma.platformSetting.findUnique({
      where: { key: `ny2027_greeting:${slug}` },
      select: { valueJson: true },
    });
    const greeting = record?.valueJson || null;
    const meta = buildGreetingMetadata(greeting, { siteUrl, slug });
    res.set("Content-Type", "text/html; charset=utf-8");
    res.set("Cache-Control", greeting ? "public, max-age=300, s-maxage=600" : "no-store");
    return res.status(greeting ? 200 : 404).send(renderGreetingOgHtml(meta));
  } catch {
    const meta = buildGreetingMetadata(null, { siteUrl, slug });
    res.set("Content-Type", "text/html; charset=utf-8");
    return res.status(500).send(renderGreetingOgHtml(meta));
  }
});

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
