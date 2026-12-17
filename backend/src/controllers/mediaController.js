import crypto from "node:crypto";
import path from "node:path";
import { DeleteObjectCommand, PutObjectCommand } from "@aws-sdk/client-s3";
import env from "../config/env.js";
import prisma from "../config/prisma.js";
import { getR2Client, isR2Configured } from "../config/r2.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { assertEventAccess } from "../utils/ownership.js";

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "audio/mpeg",
  "audio/mp4",
]);

export const listMediaByEvent = asyncHandler(async (req, res) => {
  await assertEventAccess(req.params.eventId, req.user);

  const media = await prisma.media.findMany({
    where: { eventId: req.params.eventId },
    orderBy: { createdAt: "desc" },
  });

  res.json({ success: true, data: media });
});

export const uploadMedia = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, "No file uploaded");
  }

  if (!ALLOWED_MIME_TYPES.has(req.file.mimetype)) {
    throw new ApiError(400, "Unsupported file type. Allowed: JPEG, PNG, WEBP, GIF, MP3, M4A");
  }

  const eventId = req.body.eventId || null;
  if (eventId) {
    await assertEventAccess(eventId, req.user);
  }

  const purpose = ["COVER", "GALLERY", "AVATAR", "MUSIC", "TEMPLATE", "KHQR"].includes(
    req.body.purpose
  )
    ? req.body.purpose
    : "GALLERY";

  if (!isR2Configured()) {
    throw new ApiError(
      503,
      "Cloudflare R2 storage is not configured. Set R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, and R2_BUCKET_NAME in backend/.env."
    );
  }

  const ext = path.extname(req.file.originalname) || "";
  const objectKey = `events/${eventId || req.user.id}/${purpose.toLowerCase()}/${crypto.randomUUID()}${ext}`;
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
  const url = `${baseUrl}/${objectKey}`;

  const record = await prisma.media.create({
    data: {
      userId: req.user.id,
      eventId,
      purpose,
      fileName: req.file.originalname,
      mimeType: req.file.mimetype,
      sizeBytes: req.file.size,
      objectKey,
      url,
    },
  });

  res.status(201).json({ success: true, data: record });
});

export const deleteMedia = asyncHandler(async (req, res) => {
  const existing = await prisma.media.findUnique({ where: { id: req.params.id } });
  if (!existing) throw new ApiError(404, "Media not found");

  if (req.user.role !== "ADMIN" && existing.userId !== req.user.id) {
    throw new ApiError(403, "You do not have permission to delete this media");
  }

  if (isR2Configured()) {
    const r2 = getR2Client();
    await r2.send(
      new DeleteObjectCommand({
        Bucket: env.r2.bucketName,
        Key: existing.objectKey,
      })
    );
  }

  await prisma.media.delete({ where: { id: existing.id } });
  res.json({ success: true, message: "Media deleted" });
});
