import crypto from "node:crypto";
import path from "node:path";
import { PutObjectCommand } from "@aws-sdk/client-s3";
import env from "../config/env.js";
import prisma from "../config/prisma.js";
import { getR2Client, isR2Configured } from "../config/r2.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";

const ALLOWED_AVATAR_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);

export const getProfile = asyncHandler(async (req, res) => {
  res.json({ success: true, data: req.user });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const { fullName, username, phone } = req.body;
  const normalizedUsername =
    username !== undefined
      ? username
        ? String(username).trim().toLowerCase()
        : null
      : undefined;

  if (normalizedUsername) {
    const existing = await prisma.user.findFirst({
      where: {
        username: { equals: normalizedUsername, mode: "insensitive" },
        NOT: { id: req.user.id },
      },
    });
    if (existing) {
      throw new ApiError(409, "This username is already taken");
    }
  }

  const updated = await prisma.user.update({
    where: { id: req.user.id },
    data: {
      ...(fullName !== undefined ? { fullName } : {}),
      ...(normalizedUsername !== undefined ? { username: normalizedUsername } : {}),
      ...(phone !== undefined ? { phone } : {}),
    },
    select: {
      id: true,
      email: true,
      username: true,
      fullName: true,
      phone: true,
      avatarUrl: true,
      role: true,
      isActive: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  res.json({ success: true, data: updated });
});

export const uploadAvatar = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, "No image file uploaded.");
  }
  if (!ALLOWED_AVATAR_TYPES.has(req.file.mimetype)) {
    throw new ApiError(400, "Only JPEG, PNG, WEBP, or GIF images are allowed.");
  }
  if (!isR2Configured()) {
    throw new ApiError(503, "Cloudflare R2 storage is not configured.");
  }

  const ext = path.extname(req.file.originalname || "").toLowerCase() || ".jpg";
  const objectKey = `avatars/${req.user.id}/${crypto.randomUUID()}${ext}`;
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
  const avatarUrl = `${baseUrl}/${objectKey}`;

  const updated = await prisma.user.update({
    where: { id: req.user.id },
    data: { avatarUrl },
    select: {
      id: true,
      email: true,
      username: true,
      fullName: true,
      phone: true,
      avatarUrl: true,
      role: true,
      isActive: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  res.json({
    success: true,
    data: {
      avatarUrl,
      user: updated,
    },
  });
});

export const getMyActivity = asyncHandler(async (req, res) => {
  const [logs, recentRsvps] = await Promise.all([
    prisma.activityLog.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: "desc" },
      take: 15,
    }),
    prisma.rSVP.findMany({
      where: { event: { userId: req.user.id } },
      include: { event: { select: { id: true, title: true } } },
      orderBy: { submittedAt: "desc" },
      take: 10,
    }),
  ]);

  const feed = [
    ...recentRsvps.map((r) => ({
      id: `rsvp-${r.id}`,
      type: "RSVP",
      title: `${r.guestName} (${r.status})`,
      subtitle: r.event?.title || "Event RSVP",
      createdAt: r.submittedAt,
    })),
    ...logs.map((l) => ({
      id: `log-${l.id}`,
      type: l.action,
      title: l.action.replace(/_/g, " "),
      subtitle: l.entityType || "Account",
      createdAt: l.createdAt,
    })),
  ]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 15);

  res.json({ success: true, data: feed });
});
