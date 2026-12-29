import jwt from "jsonwebtoken";
import env from "../config/env.js";
import prisma from "../config/prisma.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";

function parseBrowser(userAgent = "") {
  const ua = String(userAgent || "");
  if (!ua) return "Unknown";
  if (/Edg\//i.test(ua)) return "Edge";
  if (/OPR\/|Opera/i.test(ua)) return "Opera";
  if (/SamsungBrowser\//i.test(ua)) return "Samsung Internet";
  if (/Chrome\/|CriOS\//i.test(ua)) return "Chrome";
  if (/Firefox\/|FxiOS\//i.test(ua)) return "Firefox";
  if (/Safari\//i.test(ua)) return "Safari";
  return "Other";
}

function extractClientIp(req) {
  const fwd = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim();
  const realIp = String(req.headers["x-real-ip"] || "").trim();
  const cfIp = String(req.headers["cf-connecting-ip"] || "").trim();
  const raw = cfIp || fwd || realIp || String(req.ip || req.socket?.remoteAddress || "").trim();
  return raw.replace(/^::ffff:/, "").slice(0, 64) || null;
}

function resolveOptionalUserId(req) {
  const authHeader = String(req.headers.authorization || "");
  if (!authHeader.startsWith("Bearer ")) return null;
  const token = authHeader.slice(7).trim();
  if (!token) return null;
  try {
    const payload = jwt.verify(token, env.jwtSecret);
    return payload?.sub || payload?.userId || payload?.id || null;
  } catch {
    return null;
  }
}

function escapeCsvCell(val) {
  const s = String(val ?? "");
  if (/[",\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

const ANALYTICS_SETTING_KEY = "analytics_config";
const LIVE_WINDOW_MS = 5 * 60 * 1000;
const GA_ID_REGEX = /^G-[A-Z0-9]{6,14}$/i;

function classifyReferrer(referrerRaw) {
  const raw = String(referrerRaw || "").trim();
  if (!raw) return { source: "Direct", host: "" };
  let host = "";
  try {
    host = new URL(raw).hostname.toLowerCase().replace(/^www\./, "");
  } catch {
    host = raw.toLowerCase();
  }
  if (!host) return { source: "Direct", host: "" };
  if (host.includes("facebook.") || host === "fb.com" || host === "m.facebook.com" || host === "l.facebook.com") {
    return { source: "Facebook", host };
  }
  if (host.includes("t.me") || host.includes("telegram.")) {
    return { source: "Telegram", host };
  }
  if (host.includes("google.")) {
    return { source: "Google", host };
  }
  return { source: "Other", host };
}

function classifyPage(pathRaw) {
  const path = String(pathRaw || "/").split("?")[0].split("#")[0] || "/";
  if (path === "/") return { key: "homepage", label: "Homepage", path };
  if (path === "/templates") return { key: "templates", label: "Templates", path };
  if (path.startsWith("/templates/")) return { key: "demo", label: "Invitation Demo", path };
  if (path.startsWith("/pricing")) return { key: "pricing", label: "Pricing", path };
  if (path.startsWith("/how-it-works")) return { key: "how-it-works", label: "How It Works", path };
  if (path === "/login" || path === "/register") {
    return { key: "auth", label: "Login / Register", path };
  }
  if (path.startsWith("/i/") || path.startsWith("/invite/")) {
    return { key: "invitation", label: "Public Invitation", path };
  }
  return { key: "other", label: path, path };
}

function sanitizeDeviceType(value, userAgent = "") {
  const val = String(value || "").toLowerCase();
  if (val === "mobile" || val === "tablet" || val === "desktop") return val;
  const ua = String(userAgent || "").toLowerCase();
  if (/ipad|tablet|playbook|silk/.test(ua)) return "tablet";
  if (/mobile|iphone|ipod|android|blackberry|iemobile|opera mini/.test(ua)) return "mobile";
  return "desktop";
}

function extractGeoFromHeaders(headers = {}) {
  const country =
    headers["x-vercel-ip-country"] ||
    headers["cf-ipcountry"] ||
    headers["x-country-code"] ||
    "";
  const cityRaw =
    headers["x-vercel-ip-city"] ||
    headers["cf-ipcity"] ||
    headers["x-city"] ||
    "";

  let city = String(cityRaw || "").trim();
  try {
    if (city) city = decodeURIComponent(city);
  } catch {
    // Keep original city value
  }

  return {
    country: String(country || "").trim().slice(0, 64) || null,
    city: city.slice(0, 64) || null,
  };
}

function isTrackablePublicPath(path) {
  const clean = String(path || "").trim();
  if (!clean.startsWith("/")) return false;
  if (clean.startsWith("/admin") || clean.startsWith("/dashboard")) return false;
  if (clean.startsWith("/api")) return false;
  return true;
}

function getPeriodStart(period) {
  const now = new Date();
  const start = new Date(now);
  if (period === "daily") {
    start.setHours(0, 0, 0, 0);
    return start;
  }
  if (period === "weekly") {
    start.setDate(now.getDate() - 6);
    start.setHours(0, 0, 0, 0);
    return start;
  }
  if (period === "yearly") {
    start.setMonth(now.getMonth() - 11, 1);
    start.setHours(0, 0, 0, 0);
    return start;
  }
  // Default: monthly (last 30 days)
  start.setDate(now.getDate() - 29);
  start.setHours(0, 0, 0, 0);
  return start;
}

function buildTimeBuckets(period, startDate) {
  const now = new Date();
  const buckets = [];
  const cursor = new Date(startDate);

  if (period === "daily") {
    for (let h = 0; h < 24; h += 1) {
      const label = `${String(h).padStart(2, "0")}:00`;
      buckets.push({
        key: String(h),
        label,
        visitors: 0,
        pageViews: 0,
        _unique: new Set(),
      });
    }
    return buckets;
  }

  if (period === "yearly") {
    for (let i = 0; i < 12; i += 1) {
      const d = new Date(startDate.getFullYear(), startDate.getMonth() + i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      const label = d.toLocaleDateString("en-US", { month: "short", year: "2-digit" });
      buckets.push({
        key,
        label,
        visitors: 0,
        pageViews: 0,
        _unique: new Set(),
      });
    }
    return buckets;
  }

  while (cursor <= now) {
    const key = cursor.toISOString().slice(0, 10);
    const label = cursor.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
    buckets.push({
      key,
      label,
      visitors: 0,
      pageViews: 0,
      _unique: new Set(),
    });
    cursor.setDate(cursor.getDate() + 1);
  }
  return buckets;
}

function getBucketKey(date, period) {
  if (period === "daily") return String(date.getHours());
  if (period === "yearly") {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
  }
  return date.toISOString().slice(0, 10);
}

export const trackPageView = asyncHandler(async (req, res) => {
  const path = String(req.body.path || "/").slice(0, 300);
  if (!isTrackablePublicPath(path)) {
    return res.status(202).json({ success: true, ignored: true });
  }

  const visitorId = String(req.body.visitorId || "").trim().slice(0, 80);
  const sessionId = String(req.body.sessionId || "").trim().slice(0, 80);
  if (!visitorId || !sessionId) {
    return res.status(400).json({ success: false, message: "visitorId and sessionId are required" });
  }

  // Skip referrer if it came from the same host
  let referrerRaw = String(req.body.referrer || "").trim().slice(0, 500);
  if (referrerRaw && req.headers.host) {
    try {
      const refHost = new URL(referrerRaw).host.toLowerCase();
      const originHost = String(req.headers.origin ? new URL(req.headers.origin).host : req.headers.host).toLowerCase();
      if (refHost === originHost) referrerRaw = "";
    } catch {
      referrerRaw = "";
    }
  }

  const { source: referrerSource, host: referrerHost } = classifyReferrer(referrerRaw);
  const page = classifyPage(path);
  const pageUrl = String(req.body.pageUrl || page.path).trim().slice(0, 500);
  const userAgent = req.headers["user-agent"] || "";
  const deviceType = sanitizeDeviceType(req.body.deviceType, userAgent);
  const browser = parseBrowser(userAgent);
  const ipAddress = extractClientIp(req);
  const userId = resolveOptionalUserId(req);
  const geo = extractGeoFromHeaders(req.headers);
  const nowIso = new Date().toISOString();

  // Deduplicate rapid re-render hits for same session + path within 5 seconds
  const fiveSecAgo = new Date(Date.now() - 5000);
  const recentDup = await prisma.activityLog.findFirst({
    where: {
      entityType: "Analytics",
      action: "PAGE_VIEW",
      entityId: sessionId,
      createdAt: { gte: fiveSecAgo },
    },
    orderBy: { createdAt: "desc" },
    select: { id: true, metadataJson: true },
  });
  if (recentDup && recentDup.metadataJson?.path === page.path) {
    return res.status(200).json({ success: true, deduplicated: true });
  }

  await prisma.activityLog.create({
    data: {
      userId,
      action: "PAGE_VIEW",
      entityType: "Analytics",
      entityId: sessionId,
      ipAddress,
      metadataJson: {
        visitorId,
        sessionId,
        path: page.path,
        pageUrl,
        pageKey: page.key,
        pageLabel: page.label,
        referrerSource,
        referrerHost: referrerHost || null,
        deviceType,
        browser,
        country: geo.country,
        city: geo.city,
        isReturning: Boolean(req.body.isReturning),
        durationSec: 0,
        lastSeenAt: nowIso,
      },
    },
  });

  res.status(201).json({ success: true });
});

export const trackHeartbeat = asyncHandler(async (req, res) => {
  const sessionId = String(req.body.sessionId || "").trim().slice(0, 80);
  const durationSecRaw = Number(req.body.durationSec || 0);
  const durationSec = Number.isFinite(durationSecRaw)
    ? Math.max(0, Math.min(86400, Math.round(durationSecRaw)))
    : 0;

  if (!sessionId) {
    return res.status(400).json({ success: false, message: "sessionId is required" });
  }

  const latest = await prisma.activityLog.findFirst({
    where: {
      entityType: "Analytics",
      entityId: sessionId,
      action: "PAGE_VIEW",
    },
    orderBy: { createdAt: "desc" },
  });

  if (latest) {
    const prevMeta = latest.metadataJson && typeof latest.metadataJson === "object" ? latest.metadataJson : {};
    await prisma.activityLog.update({
      where: { id: latest.id },
      data: {
        metadataJson: {
          ...prevMeta,
          durationSec: Math.max(Number(prevMeta.durationSec || 0), durationSec),
          lastSeenAt: new Date().toISOString(),
        },
      },
    });
  }

  res.json({ success: true });
});

export const getPublicAnalyticsConfig = asyncHandler(async (req, res) => {
  const setting = await prisma.platformSetting.findUnique({
    where: { key: ANALYTICS_SETTING_KEY },
  });
  const val = setting?.valueJson && typeof setting.valueJson === "object" ? setting.valueJson : {};
  const gaMeasurementId = typeof val.gaMeasurementId === "string" ? val.gaMeasurementId.trim() : "";

  res.json({
    success: true,
    data: {
      gaMeasurementId: GA_ID_REGEX.test(gaMeasurementId) ? gaMeasurementId : "",
    },
  });
});

export const getAdminAnalyticsConfig = asyncHandler(async (req, res) => {
  const setting = await prisma.platformSetting.findUnique({
    where: { key: ANALYTICS_SETTING_KEY },
  });
  const val = setting?.valueJson && typeof setting.valueJson === "object" ? setting.valueJson : {};

  res.json({
    success: true,
    data: {
      gaMeasurementId: typeof val.gaMeasurementId === "string" ? val.gaMeasurementId : "",
      updatedAt: setting?.updatedAt || null,
    },
  });
});

export const updateAdminAnalyticsConfig = asyncHandler(async (req, res) => {
  const rawId = String(req.body.gaMeasurementId || "").trim().toUpperCase();
  if (rawId && !GA_ID_REGEX.test(rawId)) {
    throw new ApiError(400, "Invalid GA4 Measurement ID format (expected e.g. G-XXXXXXXXXX)");
  }

  const saved = await prisma.platformSetting.upsert({
    where: { key: ANALYTICS_SETTING_KEY },
    update: { valueJson: { gaMeasurementId: rawId } },
    create: { key: ANALYTICS_SETTING_KEY, valueJson: { gaMeasurementId: rawId } },
  });

  res.json({
    success: true,
    data: {
      gaMeasurementId: rawId,
      updatedAt: saved.updatedAt,
    },
    message: rawId ? "Google Analytics 4 ID saved" : "Google Analytics 4 integration cleared",
  });
});

export const getVisitorAnalytics = asyncHandler(async (req, res) => {
  const periodRaw = String(req.query.period || "monthly").toLowerCase();
  const period = ["daily", "weekly", "monthly", "yearly"].includes(periodRaw)
    ? periodRaw
    : "monthly";

  const periodStart = getPeriodStart(period);
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const liveCutoff = Date.now() - LIVE_WINDOW_MS;

  const [allLogs, registrations, invitationsCreated, paidPayments] = await Promise.all([
    prisma.activityLog.findMany({
      where: {
        entityType: "Analytics",
        action: "PAGE_VIEW",
        createdAt: { gte: periodStart },
      },
      orderBy: { createdAt: "desc" },
      take: 10000,
    }),
    prisma.user.count({
      where: {
        role: "CUSTOMER",
        createdAt: { gte: periodStart },
      },
    }),
    prisma.event.count({
      where: {
        createdAt: { gte: periodStart },
      },
    }),
    prisma.payment.count({
      where: {
        status: "PAID",
        createdAt: { gte: periodStart },
      },
    }),
  ]);

  const buckets = buildTimeBuckets(period, periodStart);
  const bucketMap = new Map(buckets.map((b) => [b.key, b]));

  const uniqueVisitorsSet = new Set();
  const todayVisitorsSet = new Set();
  const returningVisitorsSet = new Set();
  const sessionMap = new Map();
  const sourceCounts = new Map([
    ["Facebook", 0],
    ["Telegram", 0],
    ["Google", 0],
    ["Direct", 0],
    ["Other", 0],
  ]);
  const deviceCounts = new Map([
    ["mobile", 0],
    ["desktop", 0],
    ["tablet", 0],
  ]);
  const geoCounts = new Map();
  const pageCounts = new Map();
  const liveSessionsMap = new Map();

  for (const log of allLogs) {
    const meta = log.metadataJson && typeof log.metadataJson === "object" ? log.metadataJson : {};
    const visitorId = String(meta.visitorId || log.entityId || log.id);
    const sessionId = String(meta.sessionId || log.entityId || log.id);
    const createdAt = new Date(log.createdAt);

    uniqueVisitorsSet.add(visitorId);
    if (createdAt >= todayStart) {
      todayVisitorsSet.add(visitorId);
    }
    if (meta.isReturning) {
      returningVisitorsSet.add(visitorId);
    }

    // Track per-session duration (use max recorded durationSec in the session)
    const dur = Number(meta.durationSec || 0);
    const prevDur = sessionMap.get(sessionId) || 0;
    if (dur > prevDur || !sessionMap.has(sessionId)) {
      sessionMap.set(sessionId, Math.max(prevDur, dur));
    }

    // Time bucket
    const bKey = getBucketKey(createdAt, period);
    const bucket = bucketMap.get(bKey);
    if (bucket) {
      bucket.pageViews += 1;
      bucket._unique.add(visitorId);
    }

    // Source
    const src = sourceCounts.has(meta.referrerSource) ? meta.referrerSource : "Other";
    sourceCounts.set(src, (sourceCounts.get(src) || 0) + 1);

    // Device
    const dev = deviceCounts.has(meta.deviceType) ? meta.deviceType : "desktop";
    deviceCounts.set(dev, (deviceCounts.get(dev) || 0) + 1);

    // Geo (only count real detected locations)
    if (meta.country || meta.city) {
      const country = meta.country || "Unknown";
      const city = meta.city || "—";
      const gKey = `${country}||${city}`;
      const existingGeo = geoCounts.get(gKey) || { country, city, count: 0 };
      existingGeo.count += 1;
      geoCounts.set(gKey, existingGeo);
    }

    // Popular Pages
    const pLabel = meta.pageLabel || meta.path || "/";
    const pPath = meta.path || "/";
    const existingPage = pageCounts.get(pLabel) || {
      label: pLabel,
      path: pPath,
      views: 0,
      _visitors: new Set(),
    };
    existingPage.views += 1;
    existingPage._visitors.add(visitorId);
    pageCounts.set(pLabel, existingPage);

    // Live Visitors (sessions seen within last 5 minutes)
    const lastSeenTime = meta.lastSeenAt ? new Date(meta.lastSeenAt).getTime() : createdAt.getTime();
    if (lastSeenTime >= liveCutoff && !liveSessionsMap.has(sessionId)) {
      liveSessionsMap.set(sessionId, {
        sessionId,
        currentPage: pPath,
        pageLabel: pLabel,
        deviceType: dev,
        country: meta.country || null,
        city: meta.city || null,
        lastSeenAt: new Date(lastSeenTime).toISOString(),
      });
    }
  }

  const totalPageViews = allLogs.length;
  const totalSessions = sessionMap.size;
  const uniqueVisitors = uniqueVisitorsSet.size;
  const todayVisitors = todayVisitorsSet.size;
  const returningVisitors = returningVisitorsSet.size;
  const totalDurationSec = Array.from(sessionMap.values()).reduce((sum, v) => sum + v, 0);
  const avgSessionDurationSec = totalSessions > 0 ? Math.round(totalDurationSec / totalSessions) : 0;

  const series = buckets.map((b) => ({
    label: b.label,
    visitors: b._unique.size,
    pageViews: b.pageViews,
  }));

  const trafficSources = Array.from(sourceCounts.entries()).map(([name, count]) => ({
    name,
    count,
    percentage: totalPageViews > 0 ? Number(((count / totalPageViews) * 100).toFixed(1)) : 0,
  }));

  const devices = [
    { name: "Mobile", key: "mobile", count: deviceCounts.get("mobile") || 0 },
    { name: "Desktop", key: "desktop", count: deviceCounts.get("desktop") || 0 },
    { name: "Tablet", key: "tablet", count: deviceCounts.get("tablet") || 0 },
  ].map((d) => ({
    ...d,
    percentage: totalPageViews > 0 ? Number(((d.count / totalPageViews) * 100).toFixed(1)) : 0,
  }));

  const geography = Array.from(geoCounts.values())
    .sort((a, b) => b.count - a.count)
    .slice(0, 12)
    .map((g) => ({
      ...g,
      percentage: totalPageViews > 0 ? Number(((g.count / totalPageViews) * 100).toFixed(1)) : 0,
    }));

  const popularPages = Array.from(pageCounts.values())
    .map((p) => ({
      label: p.label,
      path: p.path,
      views: p.views,
      uniqueVisitors: p._visitors.size,
      percentage: totalPageViews > 0 ? Number(((p.views / totalPageViews) * 100).toFixed(1)) : 0,
    }))
    .sort((a, b) => b.views - a.views)
    .slice(0, 10);

  const liveVisitors = Array.from(liveSessionsMap.values())
    .sort((a, b) => new Date(b.lastSeenAt) - new Date(a.lastSeenAt))
    .slice(0, 20);

  const conversion = {
    visits: uniqueVisitors,
    registrations,
    invitationsCreated,
    successfulPayments: paidPayments,
    visitToRegistrationRate:
      uniqueVisitors > 0 ? Number(((registrations / uniqueVisitors) * 100).toFixed(1)) : 0,
    registrationToInvitationRate:
      registrations > 0 ? Number(((invitationsCreated / registrations) * 100).toFixed(1)) : 0,
    invitationToPaymentRate:
      invitationsCreated > 0 ? Number(((paidPayments / invitationsCreated) * 100).toFixed(1)) : 0,
  };

  res.json({
    success: true,
    data: {
      period,
      generatedAt: new Date().toISOString(),
      overview: {
        totalVisitors: totalSessions,
        todayVisitors,
        uniqueVisitors,
        totalPageViews,
        avgSessionDurationSec,
        returningVisitors,
      },
      series,
      trafficSources,
      devices,
      geography,
      popularPages,
      live: {
        activeCount: liveSessionsMap.size,
        visitors: liveVisitors,
      },
      conversion,
    },
  });
});

export const getVisitorActivity = asyncHandler(async (req, res) => {
  const search = String(req.query.search || "").trim().toLowerCase();
  const visitorTypeRaw = String(req.query.visitorType || "ALL").toUpperCase();
  const visitorType = ["ALL", "USER", "GUEST"].includes(visitorTypeRaw) ? visitorTypeRaw : "ALL";
  const sortOrder = String(req.query.sort || "desc").toLowerCase() === "asc" ? "asc" : "desc";
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const pageSize = Math.min(100, Math.max(5, Number.parseInt(req.query.pageSize, 10) || 10));
  const exportFormat = String(req.query.export || "").toLowerCase();

  const where = {
    entityType: "Analytics",
    action: "PAGE_VIEW",
  };

  if (visitorType === "USER") {
    where.userId = { not: null };
  } else if (visitorType === "GUEST") {
    where.userId = null;
  }

  const fromRaw = req.query.from ? new Date(String(req.query.from)) : null;
  const toRaw = req.query.to ? new Date(String(req.query.to)) : null;
  if ((fromRaw && !Number.isNaN(fromRaw.getTime())) || (toRaw && !Number.isNaN(toRaw.getTime()))) {
    where.createdAt = {};
    if (fromRaw && !Number.isNaN(fromRaw.getTime())) {
      fromRaw.setHours(0, 0, 0, 0);
      where.createdAt.gte = fromRaw;
    }
    if (toRaw && !Number.isNaN(toRaw.getTime())) {
      toRaw.setHours(23, 59, 59, 999);
      where.createdAt.lte = toRaw;
    }
  }

  const logs = await prisma.activityLog.findMany({
    where,
    orderBy: { createdAt: sortOrder },
    take: 5000,
    include: {
      user: {
        select: { id: true, fullName: true, email: true },
      },
    },
  });

  const mapped = logs.map((log) => {
    const meta = log.metadataJson && typeof log.metadataJson === "object" ? log.metadataJson : {};
    const isUser = Boolean(log.userId && log.user);
    const visitorIdShort = String(meta.visitorId || log.id).slice(0, 6).toUpperCase();
    return {
      id: log.id,
      visitorType: isUser ? "USER" : "GUEST",
      userName: isUser ? log.user.fullName : `Guest #${visitorIdShort}`,
      userEmail: isUser ? log.user.email : null,
      ipAddress: log.ipAddress || "—",
      pageUrl: meta.pageUrl || meta.path || "/",
      pageLabel: meta.pageLabel || meta.path || "/",
      referrer: meta.referrerSource || "Direct",
      referrerHost: meta.referrerHost || null,
      country: meta.country || null,
      city: meta.city || null,
      deviceType: meta.deviceType || "desktop",
      browser: meta.browser || "Unknown",
      durationSec: Number(meta.durationSec || 0),
      visitTime: log.createdAt,
    };
  });

  const filtered = search
    ? mapped.filter((row) =>
        row.userName.toLowerCase().includes(search) ||
        (row.userEmail || "").toLowerCase().includes(search) ||
        row.ipAddress.toLowerCase().includes(search) ||
        row.pageUrl.toLowerCase().includes(search)
      )
    : mapped;

  if (exportFormat === "csv") {
    const header = [
      "Visitor Type",
      "User Name",
      "IP Address",
      "Page URL",
      "Referrer",
      "Country / City",
      "Device",
      "Browser",
      "Visit Time",
    ];
    const lines = [
      header.map(escapeCsvCell).join(","),
      ...filtered.map((r) =>
        [
          r.visitorType === "USER" ? "User" : "Guest",
          r.userName,
          r.ipAddress,
          r.pageUrl,
          r.referrer,
          [r.country, r.city].filter(Boolean).join(" / ") || "Unknown",
          r.deviceType,
          r.browser,
          new Date(r.visitTime).toISOString(),
        ]
          .map(escapeCsvCell)
          .join(",")
      ),
    ];
    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader("Content-Disposition", `attachment; filename="visitor-activity-${new Date().toISOString().slice(0, 10)}.csv"`);
    return res.send(lines.join("\n"));
  }

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * pageSize;
  const records = filtered.slice(startIdx, startIdx + pageSize);

  res.json({
    success: true,
    data: {
      records,
      total,
      page: safePage,
      pageSize,
      totalPages,
    },
  });
});
