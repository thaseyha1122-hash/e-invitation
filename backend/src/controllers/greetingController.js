import crypto from "node:crypto";
import path from "node:path";
import { PutObjectCommand } from "@aws-sdk/client-s3";
import env from "../config/env.js";
import prisma from "../config/prisma.js";
import { getR2Client, isR2Configured } from "../config/r2.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";

const GREETING_KEY_PREFIX = "ny2027_greeting:";
const MUSIC_LIBRARY_KEY = "ny2027_music_library";

const ALLOWED_AUDIO_TYPES = new Set([
  "audio/mpeg",
  "audio/mp3",
  "audio/wav",
  "audio/x-wav",
  "audio/ogg",
  "audio/mp4",
  "audio/x-m4a",
  "audio/m4a",
  "audio/aac",
  "audio/webm",
]);

const ALLOWED_AUDIO_EXTS = new Set([".mp3", ".wav", ".ogg", ".m4a", ".aac", ".webm"]);

const VALID_TEMPLATE_IDS = new Set([
  "royal-gold",
  "sweet-romance",
  "happy-moments",
  "fresh-beginning",
  "midnight-celebration",
  "family-blessings",
]);

const VALID_RELATIONSHIPS = new Set([
  "love",
  "family",
  "parents",
  "friends",
  "special-someone",
  "colleagues",
  "everyone",
]);

const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);

const MAX_DATA_URL_BYTES = 600 * 1024; // ~600 KB base64 safety cap
const MAX_MEMORIES = 6;
const MAX_MEMORY_CAPTION_LEN = 140;
const MAX_MEMORY_DATE_LEN = 40;

function sanitizeSlugBase(input) {
  const cleaned = String(input || "")
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 24);
  return cleaned || "wishes";
}

function validatePhotoUrl(raw) {
  if (!raw) return null;
  const value = String(raw).trim();
  if (!value) return null;
  if (/^https?:\/\//i.test(value)) {
    return value.slice(0, 1000);
  }
  if (/^\/(?:src\/)?assets\/[a-zA-Z0-9._/-]+\.(jpe?g|png|webp|gif)(\?[a-zA-Z0-9=&_-]*)?$/i.test(value) && !value.includes("..")) {
    return value;
  }
  if (/^data:image\/(jpeg|jpg|png|webp|gif);base64,/i.test(value)) {
    if (value.length > MAX_DATA_URL_BYTES) {
      throw new ApiError(400, "Uploaded photo is too large. Please use a smaller image.");
    }
    return value;
  }
  throw new ApiError(400, "Invalid photo URL format.");
}

function validateMusicUrl(raw) {
  if (!raw) return null;
  const value = String(raw).trim();
  if (!value) return null;
  if (/^https?:\/\//i.test(value)) {
    return value.slice(0, 1000);
  }
  if (/^\/audio\/[a-zA-Z0-9._-]+\.(mp3|wav|ogg|m4a|aac|webm)$/i.test(value)) {
    return value;
  }
  throw new ApiError(400, "Invalid music URL format.");
}

function validateMemories(rawMemories) {
  if (!Array.isArray(rawMemories)) return [];
  if (rawMemories.length > MAX_MEMORIES) {
    throw new ApiError(400, `You can attach at most ${MAX_MEMORIES} memory photos.`);
  }
  return rawMemories
    .map((item, idx) => {
      if (!item || typeof item !== "object") return null;
      const url = validatePhotoUrl(item.url);
      if (!url) return null;
      const thumbnailUrl = item.thumbnailUrl ? validatePhotoUrl(item.thumbnailUrl) : url;
      const id = String(item.id || `mem-${idx + 1}`).trim().slice(0, 64);
      const caption = String(item.caption || "").trim().slice(0, MAX_MEMORY_CAPTION_LEN);
      const date = String(item.date || "").trim().slice(0, MAX_MEMORY_DATE_LEN);
      return { id, url, thumbnailUrl, caption, date };
    })
    .filter(Boolean);
}

const VALID_MEMORY_LAYOUTS = new Set([
  "featured-gallery",
  "polaroid",
  "film-strip",
  "collage",
]);

const VALID_TEXT_ALIGNS = new Set(["left", "center", "right"]);

export const createGreeting = asyncHandler(async (req, res) => {
  const templateId = String(req.body.templateId || "").trim().toLowerCase();
  const greetingTitle = req.body.greetingTitle
    ? String(req.body.greetingTitle).trim().slice(0, 80)
    : null;
  const wishesHeadline = req.body.wishesHeadline
    ? String(req.body.wishesHeadline).trim().slice(0, 80)
    : null;
  const rawAlign = String(req.body.textAlign || "center").toLowerCase();
  const textAlign = VALID_TEXT_ALIGNS.has(rawAlign) ? rawAlign : "center";
  const rawMemoryLayout = String(req.body.memoryLayout || "").toLowerCase();
  const memoryLayout = VALID_MEMORY_LAYOUTS.has(rawMemoryLayout) ? rawMemoryLayout : null;
  const countdownEnabled = req.body.countdownEnabled !== false;
  const recipientName = String(req.body.recipientName || "").trim();
  const senderName = String(req.body.senderName || "").trim();
  const message = String(req.body.message || "").trim();
  const language = req.body.language === "km" ? "km" : "en";
  const relationship = VALID_RELATIONSHIPS.has(String(req.body.relationship || "").toLowerCase())
    ? String(req.body.relationship).toLowerCase()
    : "everyone";
  const musicEnabled = req.body.musicEnabled !== false;
  const cheersEnabled = Boolean(req.body.cheersEnabled);
  const fireworksEnabled = req.body.fireworksEnabled !== false;
  const secretWishEnabled = req.body.secretWishEnabled !== false;
  const secretWishMessage = req.body.secretWishMessage
    ? String(req.body.secretWishMessage).trim().slice(0, 400)
    : null;
  const customBgUrl = validatePhotoUrl(req.body.customBgUrl);
  const musicUrl = validateMusicUrl(req.body.musicUrl);
  const musicTitle = req.body.musicTitle ? String(req.body.musicTitle).trim().slice(0, 80) : null;
  const photoUrl = validatePhotoUrl(req.body.photoUrl);
  const memories = validateMemories(req.body.memories);
  const memoriesEnabled = Boolean(req.body.memoriesEnabled) && memories.length > 0;

  if (!VALID_TEMPLATE_IDS.has(templateId)) {
    throw new ApiError(400, "Invalid greeting template selected.");
  }
  if (!recipientName || recipientName.length > 80) {
    throw new ApiError(400, "Recipient name is required (max 80 characters).");
  }
  if (!senderName || senderName.length > 80) {
    throw new ApiError(400, "Sender name is required (max 80 characters).");
  }
  if (!message || message.length > 1000) {
    throw new ApiError(400, "Greeting message is required (max 1000 characters).");
  }

  const base = sanitizeSlugBase(recipientName);
  let slug = "";
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const suffix = crypto.randomBytes(2).toString("hex");
    const candidate = `${base}-2027-${suffix}`;
    const existing = await prisma.platformSetting.findUnique({
      where: { key: `${GREETING_KEY_PREFIX}${candidate}` },
      select: { key: true },
    });
    if (!existing) {
      slug = candidate;
      break;
    }
  }
  if (!slug) {
    slug = `ny2027-${crypto.randomUUID().slice(0, 8)}`;
  }

  const greeting = {
    slug,
    userId: req.user?.id || null,
    templateId,
    greetingTitle,
    wishesHeadline,
    textAlign,
    memoryLayout,
    countdownEnabled,
    recipientName,
    senderName,
    message,
    language,
    relationship,
    photoUrl,
    customBgUrl,
    memoriesEnabled,
    memories,
    cheersEnabled,
    fireworksEnabled,
    secretWishEnabled,
    secretWishMessage,
    musicEnabled,
    musicUrl,
    musicTitle,
    createdAt: new Date().toISOString(),
  };

  await prisma.platformSetting.create({
    data: {
      key: `${GREETING_KEY_PREFIX}${slug}`,
      valueJson: greeting,
    },
  });

  res.status(201).json({
    success: true,
    data: {
      slug,
      greeting,
      sharePath: `/greeting/${slug}`,
    },
  });
});

export const listMyGreetings = asyncHandler(async (req, res) => {
  const rows = await prisma.platformSetting.findMany({
    where: { key: { startsWith: GREETING_KEY_PREFIX } },
    select: { valueJson: true },
  });

  const mine = rows
    .map((row) => row.valueJson)
    .filter((g) => g && g.userId === req.user.id)
    .sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime())
    .map((g) => ({
      slug: g.slug,
      templateId: g.templateId,
      greetingTitle: g.greetingTitle || null,
      recipientName: g.recipientName,
      senderName: g.senderName,
      language: g.language || "en",
      customBgUrl: g.customBgUrl || null,
      photoUrl: g.photoUrl || null,
      ogImageUrl: g.ogImageUrl || null,
      ogIncludeQr: g.ogIncludeQr !== false,
      ogIncludeExcerpt: Boolean(g.ogIncludeExcerpt),
      messageExcerpt: g.message ? String(g.message).trim().slice(0, 120) : "",
      coverMemoryUrl:
        Array.isArray(g.memories) && g.memories[0]?.url ? g.memories[0].url : null,
      memories: Array.isArray(g.memories)
        ? g.memories.slice(0, 6).map((m) => ({ id: m.id, url: m.url, thumbnailUrl: m.thumbnailUrl || m.url }))
        : [],
      createdAt: g.createdAt,
      updatedAt: g.updatedAt || g.createdAt,
      memoriesCount: Array.isArray(g.memories) && g.memoriesEnabled ? g.memories.length : 0,
      sharePath: `/greeting/${g.slug}`,
    }));

  res.json({
    success: true,
    data: mine,
  });
});

export const updateMyGreeting = asyncHandler(async (req, res) => {
  const slug = String(req.params.slug || "").trim().toLowerCase();
  if (!slug || !/^[a-z0-9-]{3,80}$/.test(slug)) {
    throw new ApiError(400, "Invalid greeting slug.");
  }

  const key = `${GREETING_KEY_PREFIX}${slug}`;
  const record = await prisma.platformSetting.findUnique({
    where: { key },
    select: { valueJson: true },
  });

  if (!record?.valueJson) {
    throw new ApiError(404, "Greeting not found.");
  }

  const isOwner = record.valueJson.userId === req.user.id;
  const isAdmin = req.user.role === "ADMIN";
  if (!isOwner && !isAdmin) {
    throw new ApiError(403, "You do not have permission to edit this greeting.");
  }

  const templateId = String(req.body.templateId || record.valueJson.templateId || "").trim().toLowerCase();
  const greetingTitle = req.body.greetingTitle
    ? String(req.body.greetingTitle).trim().slice(0, 80)
    : null;
  const wishesHeadline = req.body.wishesHeadline
    ? String(req.body.wishesHeadline).trim().slice(0, 80)
    : null;
  const rawAlign = String(req.body.textAlign || "center").toLowerCase();
  const textAlign = VALID_TEXT_ALIGNS.has(rawAlign) ? rawAlign : "center";
  const rawMemoryLayout = String(req.body.memoryLayout || "").toLowerCase();
  const memoryLayout = VALID_MEMORY_LAYOUTS.has(rawMemoryLayout) ? rawMemoryLayout : null;
  const countdownEnabled = req.body.countdownEnabled !== false;
  const recipientName = String(req.body.recipientName || "").trim();
  const senderName = String(req.body.senderName || "").trim();
  const message = String(req.body.message || "").trim();
  const language = req.body.language === "km" ? "km" : "en";
  const relationship = VALID_RELATIONSHIPS.has(String(req.body.relationship || "").toLowerCase())
    ? String(req.body.relationship).toLowerCase()
    : "everyone";
  const musicEnabled = req.body.musicEnabled !== false;
  const cheersEnabled = Boolean(req.body.cheersEnabled);
  const fireworksEnabled = req.body.fireworksEnabled !== false;
  const secretWishEnabled = req.body.secretWishEnabled !== false;
  const secretWishMessage = req.body.secretWishMessage
    ? String(req.body.secretWishMessage).trim().slice(0, 400)
    : null;
  const customBgUrl = validatePhotoUrl(req.body.customBgUrl);
  const musicUrl = validateMusicUrl(req.body.musicUrl);
  const musicTitle = req.body.musicTitle ? String(req.body.musicTitle).trim().slice(0, 80) : null;
  const photoUrl = validatePhotoUrl(req.body.photoUrl);
  const memories = validateMemories(req.body.memories);
  const memoriesEnabled = Boolean(req.body.memoriesEnabled) && memories.length > 0;

  if (!VALID_TEMPLATE_IDS.has(templateId)) {
    throw new ApiError(400, "Invalid greeting template selected.");
  }
  if (!recipientName || recipientName.length > 80) {
    throw new ApiError(400, "Recipient name is required (max 80 characters).");
  }
  if (!senderName || senderName.length > 80) {
    throw new ApiError(400, "Sender name is required (max 80 characters).");
  }
  if (!message || message.length > 1000) {
    throw new ApiError(400, "Greeting message is required (max 1000 characters).");
  }

  const updated = {
    ...record.valueJson,
    slug,
    templateId,
    greetingTitle,
    wishesHeadline,
    textAlign,
    memoryLayout,
    countdownEnabled,
    recipientName,
    senderName,
    message,
    language,
    relationship,
    photoUrl,
    customBgUrl,
    memoriesEnabled,
    memories,
    cheersEnabled,
    fireworksEnabled,
    secretWishEnabled,
    secretWishMessage,
    musicEnabled,
    musicUrl,
    musicTitle,
    updatedAt: new Date().toISOString(),
  };

  await prisma.platformSetting.update({
    where: { key },
    data: { valueJson: updated },
  });

  res.json({
    success: true,
    data: {
      slug,
      greeting: updated,
      sharePath: `/greeting/${slug}`,
    },
  });
});

export const deleteMyGreeting = asyncHandler(async (req, res) => {
  const slug = String(req.params.slug || "").trim().toLowerCase();
  if (!slug || !/^[a-z0-9-]{3,80}$/.test(slug)) {
    throw new ApiError(400, "Invalid greeting slug.");
  }

  const key = `${GREETING_KEY_PREFIX}${slug}`;
  const record = await prisma.platformSetting.findUnique({
    where: { key },
    select: { valueJson: true },
  });

  if (!record?.valueJson) {
    throw new ApiError(404, "Greeting not found.");
  }

  const isOwner = record.valueJson.userId === req.user.id;
  const isAdmin = req.user.role === "ADMIN";
  if (!isOwner && !isAdmin) {
    throw new ApiError(403, "You do not have permission to delete this greeting.");
  }

  await prisma.platformSetting.delete({ where: { key } });

  res.json({
    success: true,
    data: { slug },
  });
});

export const updateGreetingSharePreview = asyncHandler(async (req, res) => {
  const slug = String(req.params.slug || "").trim().toLowerCase();
  if (!slug || !/^[a-z0-9-]{3,80}$/.test(slug)) {
    throw new ApiError(400, "Invalid greeting slug.");
  }

  const key = `${GREETING_KEY_PREFIX}${slug}`;
  const record = await prisma.platformSetting.findUnique({
    where: { key },
    select: { valueJson: true },
  });

  if (!record?.valueJson) {
    throw new ApiError(404, "Greeting not found.");
  }

  const isOwner = record.valueJson.userId === req.user.id;
  const isAdmin = req.user.role === "ADMIN";
  if (!isOwner && !isAdmin) {
    throw new ApiError(403, "You do not have permission to update this greeting preview.");
  }

  const rawOgUrl = req.body.ogImageUrl ? String(req.body.ogImageUrl).trim() : "";
  let ogImageUrl = null;
  if (rawOgUrl) {
    if (!/^https:\/\//i.test(rawOgUrl)) {
      throw new ApiError(400, "Social preview image must be a public HTTPS URL.");
    }
    ogImageUrl = rawOgUrl.slice(0, 1000);
  }

  const ogIncludeQr = req.body.ogIncludeQr !== false;
  const ogIncludeExcerpt = Boolean(req.body.ogIncludeExcerpt);
  const ogVersion = Date.now().toString(36);

  const updated = {
    ...record.valueJson,
    ogImageUrl,
    ogIncludeQr,
    ogIncludeExcerpt,
    ogVersion,
    updatedAt: new Date().toISOString(),
  };

  await prisma.platformSetting.update({
    where: { key },
    data: { valueJson: updated },
  });

  res.json({
    success: true,
    data: {
      slug,
      ogImageUrl,
      ogIncludeQr,
      ogIncludeExcerpt,
      ogVersion,
    },
  });
});

export const getGreetingBySlug = asyncHandler(async (req, res) => {
  const slug = String(req.params.slug || "").trim().toLowerCase();
  if (!slug || !/^[a-z0-9-]{3,80}$/.test(slug)) {
    throw new ApiError(400, "Invalid greeting link.");
  }

  const record = await prisma.platformSetting.findUnique({
    where: { key: `${GREETING_KEY_PREFIX}${slug}` },
    select: { valueJson: true },
  });

  if (!record?.valueJson) {
    throw new ApiError(404, "Greeting not found.");
  }

  res.json({
    success: true,
    data: record.valueJson,
  });
});

export const uploadGreetingPhoto = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, "No image file uploaded.");
  }
  if (!ALLOWED_IMAGE_TYPES.has(req.file.mimetype)) {
    throw new ApiError(400, "Only JPEG, PNG, WEBP, or GIF images are allowed.");
  }
  if (!isR2Configured()) {
    throw new ApiError(503, "Cloudflare R2 storage is not configured.");
  }

  const ext = path.extname(req.file.originalname) || ".jpg";
  const objectKey = `greetings/2027/${crypto.randomUUID()}${ext}`;
  const r2 = getR2Client();

  await r2.send(
    new PutObjectCommand({
      Bucket: env.r2.bucketName,
      Key: objectKey,
      Body: req.file.buffer,
      ContentType: req.file.mimetype,
    })
  );

  const baseUrl = env.r2.publicUrl
    ? env.r2.publicUrl.replace(/\/+$/, "")
    : `https://${env.r2.accountId}.r2.cloudflarestorage.com/${env.r2.bucketName}`;

  res.status(201).json({
    success: true,
    data: {
      url: `${baseUrl}/${objectKey}`,
      objectKey,
    },
  });
});

export const listGreetingMusic = asyncHandler(async (_req, res) => {
  const record = await prisma.platformSetting.findUnique({
    where: { key: MUSIC_LIBRARY_KEY },
    select: { valueJson: true },
  });
  const tracks = Array.isArray(record?.valueJson) ? record.valueJson : [];
  res.json({
    success: true,
    data: tracks,
  });
});

export const uploadGreetingMusic = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, "No audio file uploaded.");
  }
  const ext = path.extname(req.file.originalname || "").toLowerCase() || ".mp3";
  if (!ALLOWED_AUDIO_TYPES.has(req.file.mimetype) && !ALLOWED_AUDIO_EXTS.has(ext)) {
    throw new ApiError(400, "Only MP3, WAV, M4A, OGG, AAC, or WEBM audio files are allowed.");
  }
  if (!isR2Configured()) {
    throw new ApiError(503, "Cloudflare R2 storage is not configured.");
  }

  const rawTitle = String(req.body.title || "").trim();
  const defaultTitle = path.basename(req.file.originalname || "Track", ext).replace(/[-_]+/g, " ").trim();
  const title = (rawTitle || defaultTitle || "Celebration Music").slice(0, 80);
  const artist = String(req.body.artist || "").trim().slice(0, 60);

  const objectKey = `greetings/music/${crypto.randomUUID()}${ext}`;
  const r2 = getR2Client();

  await r2.send(
    new PutObjectCommand({
      Bucket: env.r2.bucketName,
      Key: objectKey,
      Body: req.file.buffer,
      ContentType: req.file.mimetype || "audio/mpeg",
    })
  );

  const baseUrl = env.r2.publicUrl
    ? env.r2.publicUrl.replace(/\/+$/, "")
    : `https://${env.r2.accountId}.r2.cloudflarestorage.com/${env.r2.bucketName}`;

  const newTrack = {
    id: crypto.randomUUID(),
    title,
    artist,
    url: `${baseUrl}/${objectKey}`,
    objectKey,
    createdAt: new Date().toISOString(),
  };

  const existing = await prisma.platformSetting.findUnique({
    where: { key: MUSIC_LIBRARY_KEY },
    select: { valueJson: true },
  });
  const currentTracks = Array.isArray(existing?.valueJson) ? existing.valueJson : [];
  const nextTracks = [newTrack, ...currentTracks];

  await prisma.platformSetting.upsert({
    where: { key: MUSIC_LIBRARY_KEY },
    create: { key: MUSIC_LIBRARY_KEY, valueJson: nextTracks },
    update: { valueJson: nextTracks },
  });

  res.status(201).json({
    success: true,
    data: newTrack,
  });
});

export const deleteGreetingMusic = asyncHandler(async (req, res) => {
  const trackId = String(req.params.id || "").trim();
  if (!trackId) {
    throw new ApiError(400, "Music track ID is required.");
  }

  const existing = await prisma.platformSetting.findUnique({
    where: { key: MUSIC_LIBRARY_KEY },
    select: { valueJson: true },
  });
  const currentTracks = Array.isArray(existing?.valueJson) ? existing.valueJson : [];
  const nextTracks = currentTracks.filter((t) => t?.id !== trackId);

  if (nextTracks.length === currentTracks.length) {
    throw new ApiError(404, "Music track not found.");
  }

  await prisma.platformSetting.upsert({
    where: { key: MUSIC_LIBRARY_KEY },
    create: { key: MUSIC_LIBRARY_KEY, valueJson: nextTracks },
    update: { valueJson: nextTracks },
  });

  res.json({
    success: true,
    data: { id: trackId },
  });
});
