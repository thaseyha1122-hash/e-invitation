import crypto from "node:crypto";
import path from "node:path";
import { ListObjectsV2Command, PutObjectCommand } from "@aws-sdk/client-s3";
import env from "../config/env.js";
import prisma from "../config/prisma.js";
import { getR2Client, isR2Configured } from "../config/r2.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { logActivity } from "../utils/activityLog.js";
import { getCached, invalidateCachePrefix, setCached } from "../utils/cache.js";
import { slugify } from "../utils/ownership.js";
import {
  canUserAccessTemplate,
  getCustomerAllowedTemplateSet,
} from "../utils/templateAccess.js";

const ALLOWED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);
const ALLOWED_AUDIO_TYPES = new Set([
  "audio/mpeg",
  "audio/mp3",
  "audio/wav",
  "audio/x-wav",
  "audio/mp4",
  "audio/m4a",
  "audio/x-m4a",
  "audio/ogg",
  "audio/aac",
  "audio/webm",
]);

// Public: only published & active templates
export const listTemplates = asyncHandler(async (req, res) => {
  const { category, eventType, featured, search, pricing } = req.query;
  const cacheKey = `templates:list:${JSON.stringify({
    category: category || "",
    eventType: eventType || "",
    featured: featured || "",
    search: search || "",
    pricing: pricing || "",
  })}`;

  res.set("Cache-Control", "public, max-age=60, stale-while-revalidate=300");
  if (!search) {
    const cached = getCached(cacheKey);
    if (cached !== undefined) {
      return res.json({ success: true, data: cached });
    }
  }

  const where = {
    isActive: true,
    isPublished: true,
    isArchived: false,
    ...(category && category !== "all"
      ? {
          OR: [
            { category: String(category) },
            { templateCategory: { slug: String(category) } },
          ],
        }
      : {}),
    ...(eventType && eventType !== "all"
      ? {
          eventTypes: {
            some: {
              OR: [
                { slug: String(eventType) },
                { id: String(eventType) },
              ],
            },
          },
        }
      : {}),
    ...(featured === "true" ? { isFeatured: true } : {}),
    ...(pricing === "free" ? { isPremium: false } : {}),
    ...(pricing === "premium" ? { isPremium: true } : {}),
    ...(search
      ? {
          OR: [
            { name: { contains: String(search), mode: "insensitive" } },
            { description: { contains: String(search), mode: "insensitive" } },
          ],
        }
      : {}),
  };

  const templates = await prisma.template.findMany({
    where,
    include: {
      templateCategory: { select: { id: true, name: true, slug: true } },
      eventTypes: { select: { id: true, slug: true, nameEn: true, nameKm: true } },
      images: { orderBy: { sortOrder: "asc" } },
    },
    orderBy: [{ displayOrder: "asc" }, { createdAt: "desc" }],
  });

  if (!search) {
    setCached(cacheKey, templates, 60_000);
  }
  res.json({ success: true, data: templates });
});

export const listMyAccessibleTemplates = asyncHandler(async (req, res) => {
  const allEligible = await prisma.template.findMany({
    where: { isActive: true, isArchived: false },
    select: { id: true, isPublished: true, isArchived: true, isActive: true },
  });

  const { assignedIds, allowedSet } = await getCustomerAllowedTemplateSet(
    req.user.id,
    allEligible
  );
  const assignedSet = new Set(assignedIds);
  const extraIds = Array.from(allowedSet);

  const templates = await prisma.template.findMany({
    where: {
      isActive: true,
      isArchived: false,
      OR: [
        { isPublished: true },
        ...(extraIds.length > 0 ? [{ id: { in: extraIds } }] : []),
      ],
    },
    include: {
      templateCategory: { select: { id: true, name: true, slug: true } },
      eventTypes: { select: { id: true, slug: true, nameEn: true, nameKm: true } },
      images: { orderBy: { sortOrder: "asc" } },
    },
    orderBy: [{ displayOrder: "asc" }, { createdAt: "desc" }],
  });

  const annotated = templates.map((tpl) => {
    const hasAccess = canUserAccessTemplate(req.user, tpl, allowedSet);
    return {
      ...tpl,
      isAssignedToMe: assignedSet.has(tpl.id),
      hasAccess,
      isLocked: !hasAccess,
    };
  });

  res.json({ success: true, data: annotated });
});

export const listPublicCategories = asyncHandler(async (req, res) => {
  const cacheKey = "templates:categories";
  res.set("Cache-Control", "public, max-age=120, stale-while-revalidate=600");
  const cached = getCached(cacheKey);
  if (cached !== undefined) {
    return res.json({ success: true, data: cached });
  }

  const categories = await prisma.templateCategory.findMany({
    where: { isActive: true },
    include: {
      _count: {
        select: {
          templates: {
            where: { isActive: true, isPublished: true, isArchived: false },
          },
        },
      },
    },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
  });

  setCached(cacheKey, categories, 120_000);
  res.json({ success: true, data: categories });
});

export const getTemplate = asyncHandler(async (req, res) => {
  const { idOrSlug } = req.params;
  const cacheKey = `templates:detail:${idOrSlug}`;
  res.set("Cache-Control", "public, max-age=60, stale-while-revalidate=300");
  const cached = getCached(cacheKey);
  if (cached !== undefined) {
    return res.json({ success: true, data: cached });
  }

  const template = await prisma.template.findFirst({
    where: {
      OR: [{ id: idOrSlug }, { slug: idOrSlug }],
      isActive: true,
      isPublished: true,
      isArchived: false,
    },
    include: {
      templateCategory: true,
      eventTypes: { select: { id: true, slug: true, nameEn: true, nameKm: true } },
      images: { orderBy: { sortOrder: "asc" } },
    },
  });

  if (!template) {
    throw new ApiError(404, "Template not found");
  }

  setCached(cacheKey, template, 60_000);
  res.json({ success: true, data: template });
});

// Admin: all templates + stats
export const listAdminTemplates = asyncHandler(async (req, res) => {
  const templates = await prisma.template.findMany({
    where: { isActive: true },
    include: {
      templateCategory: { select: { id: true, name: true, slug: true } },
      eventTypes: { select: { id: true, slug: true, nameEn: true, nameKm: true } },
      images: { orderBy: { sortOrder: "asc" } },
      _count: { select: { invitations: true } },
    },
    orderBy: [{ displayOrder: "asc" }, { createdAt: "desc" }],
  });

  const stats = {
    total: templates.length,
    published: templates.filter((t) => t.isPublished && !t.isArchived).length,
    draft: templates.filter((t) => !t.isPublished && !t.isArchived).length,
    archived: templates.filter((t) => t.isArchived).length,
    free: templates.filter((t) => !t.isPremium).length,
    premium: templates.filter((t) => t.isPremium).length,
  };

  res.json({ success: true, data: { templates, stats } });
});

export const createTemplate = asyncHandler(async (req, res) => {
  const {
    name,
    slug,
    category,
    categoryId,
    eventTypeIds,
    description,
    coverImageUrl,
    previewImages,
    price,
    previewColor,
    accentColor,
    fontFamily,
    defaultConfigJson,
    isPremium,
    isFeatured,
    isPublished,
    displayOrder,
  } = req.body;

  if (!name || String(name).trim().length < 2) {
    throw new ApiError(400, "Template name is required");
  }

  let resolvedCategoryName = category || "Modern";
  if (categoryId) {
    const catRecord = await prisma.templateCategory.findUnique({ where: { id: categoryId } });
    if (!catRecord) throw new ApiError(400, "Selected category not found");
    resolvedCategoryName = catRecord.name;
  }

  const baseSlug = slugify(slug || name) || `template-${Date.now()}`;
  const existingSlug = await prisma.template.findUnique({ where: { slug: baseSlug } });
  const finalSlug = existingSlug ? `${baseSlug}-${crypto.randomBytes(2).toString("hex")}` : baseSlug;

  const parsedPrice = isPremium ? Number(price || 0) : 0;

  const template = await prisma.template.create({
    data: {
      name: String(name).trim(),
      slug: finalSlug,
      category: resolvedCategoryName,
      categoryId: categoryId || null,
      description: description || null,
      coverImageUrl: coverImageUrl || null,
      price: parsedPrice,
      previewColor: previewColor || "#8F78A8",
      accentColor: accentColor || "#C5A66B",
      fontFamily: fontFamily || "Playfair Display",
      defaultConfigJson: defaultConfigJson || null,
      isPremium: Boolean(isPremium),
      isFeatured: Boolean(isFeatured),
      isPublished: isPublished !== undefined ? Boolean(isPublished) : false,
      displayOrder: Number(displayOrder) || 0,
      ...(Array.isArray(eventTypeIds) && eventTypeIds.length > 0
        ? {
            eventTypes: {
              connect: eventTypeIds.filter(Boolean).map((id) => ({ id: String(id) })),
            },
          }
        : {}),
      ...(Array.isArray(previewImages) && previewImages.length > 0
        ? {
            images: {
              create: previewImages
                .filter((img) => img?.url)
                .map((img, idx) => ({
                  url: img.url,
                  caption: img.caption || null,
                  sortOrder: idx,
                })),
            },
          }
        : {}),
    },
    include: {
      templateCategory: true,
      eventTypes: { select: { id: true, slug: true, nameEn: true, nameKm: true } },
      images: true,
    },
  });

  await logActivity({
    userId: req.user.id,
    action: "TEMPLATE_CREATED",
    entityType: "Template",
    entityId: template.id,
    ipAddress: req.ip,
  });

  invalidateCachePrefix("templates:");
  res.status(201).json({ success: true, data: template });
});

export const updateTemplate = asyncHandler(async (req, res) => {
  const existing = await prisma.template.findUnique({ where: { id: req.params.id } });
  if (!existing) throw new ApiError(404, "Template not found");

  const {
    name,
    slug,
    category,
    categoryId,
    eventTypeIds,
    description,
    coverImageUrl,
    previewImages,
    price,
    previewColor,
    accentColor,
    fontFamily,
    defaultConfigJson,
    isPremium,
    isFeatured,
    isPublished,
    displayOrder,
  } = req.body;

  let resolvedSlug;
  if (slug !== undefined && String(slug).trim()) {
    resolvedSlug = slugify(slug);
    if (!resolvedSlug) throw new ApiError(400, "Invalid template slug");
    if (resolvedSlug !== existing.slug) {
      const conflict = await prisma.template.findUnique({ where: { slug: resolvedSlug } });
      if (conflict) throw new ApiError(409, "A template with this slug already exists");
    }
  }

  let resolvedCategoryName = category;
  if (categoryId) {
    const catRecord = await prisma.templateCategory.findUnique({ where: { id: categoryId } });
    if (!catRecord) throw new ApiError(400, "Selected category not found");
    resolvedCategoryName = catRecord.name;
  }

  const nextIsPremium = isPremium !== undefined ? Boolean(isPremium) : existing.isPremium;
  const nextPrice = !nextIsPremium ? 0 : price !== undefined ? Number(price) : existing.price;

  const designChanged =
    (previewColor !== undefined && previewColor !== existing.previewColor) ||
    (accentColor !== undefined && accentColor !== existing.accentColor) ||
    (fontFamily !== undefined && fontFamily !== existing.fontFamily) ||
    (coverImageUrl !== undefined && coverImageUrl !== existing.coverImageUrl) ||
    defaultConfigJson !== undefined ||
    Array.isArray(previewImages);

  const updated = await prisma.$transaction(async (tx) => {
    if (Array.isArray(previewImages)) {
      await tx.templateImage.deleteMany({ where: { templateId: existing.id } });
      const validImgs = previewImages.filter((img) => img?.url);
      if (validImgs.length > 0) {
        await tx.templateImage.createMany({
          data: validImgs.map((img, idx) => ({
            templateId: existing.id,
            url: img.url,
            caption: img.caption || null,
            sortOrder: idx,
          })),
        });
      }
    }

    return tx.template.update({
      where: { id: existing.id },
      data: {
        ...(name !== undefined ? { name: String(name).trim() } : {}),
        ...(resolvedSlug !== undefined ? { slug: resolvedSlug } : {}),
        ...(resolvedCategoryName !== undefined ? { category: resolvedCategoryName } : {}),
        ...(categoryId !== undefined ? { categoryId: categoryId || null } : {}),
        ...(Array.isArray(eventTypeIds)
          ? {
              eventTypes: {
                set: eventTypeIds.filter(Boolean).map((id) => ({ id: String(id) })),
              },
            }
          : {}),
        ...(description !== undefined ? { description: description || null } : {}),
        ...(coverImageUrl !== undefined ? { coverImageUrl: coverImageUrl || null } : {}),
        ...(previewColor !== undefined ? { previewColor } : {}),
        ...(accentColor !== undefined ? { accentColor } : {}),
        ...(fontFamily !== undefined ? { fontFamily } : {}),
        ...(defaultConfigJson !== undefined ? { defaultConfigJson } : {}),
        ...(designChanged ? { version: { increment: 1 } } : {}),
        isPremium: nextIsPremium,
        price: nextPrice,
        ...(isFeatured !== undefined ? { isFeatured: Boolean(isFeatured) } : {}),
        ...(isPublished !== undefined ? { isPublished: Boolean(isPublished) } : {}),
        ...(displayOrder !== undefined ? { displayOrder: Number(displayOrder) || 0 } : {}),
      },
      include: {
        templateCategory: true,
        eventTypes: { select: { id: true, slug: true, nameEn: true, nameKm: true } },
        images: { orderBy: { sortOrder: "asc" } },
      },
    });
  });

  await logActivity({
    userId: req.user.id,
    action: "TEMPLATE_UPDATED",
    entityType: "Template",
    entityId: updated.id,
    ipAddress: req.ip,
  });

  invalidateCachePrefix("templates:");
  res.json({ success: true, data: updated });
});

export const publishTemplate = asyncHandler(async (req, res) => {
  const updated = await prisma.template.update({
    where: { id: req.params.id },
    data: { isPublished: true, isArchived: false },
    include: { templateCategory: true, images: true },
  });

  await logActivity({
    userId: req.user.id,
    action: "TEMPLATE_PUBLISHED",
    entityType: "Template",
    entityId: updated.id,
    ipAddress: req.ip,
  });

  invalidateCachePrefix("templates:");
  res.json({ success: true, data: updated });
});

export const unpublishTemplate = asyncHandler(async (req, res) => {
  const updated = await prisma.template.update({
    where: { id: req.params.id },
    data: { isPublished: false },
    include: { templateCategory: true, images: true },
  });

  await logActivity({
    userId: req.user.id,
    action: "TEMPLATE_UNPUBLISHED",
    entityType: "Template",
    entityId: updated.id,
    ipAddress: req.ip,
  });

  invalidateCachePrefix("templates:");
  res.json({ success: true, data: updated });
});

export const duplicateTemplate = asyncHandler(async (req, res) => {
  const source = await prisma.template.findUnique({
    where: { id: req.params.id },
    include: { images: { orderBy: { sortOrder: "asc" } } },
  });
  if (!source) throw new ApiError(404, "Template not found");

  const copySlug = `${source.slug}-copy-${crypto.randomBytes(2).toString("hex")}`;

  const duplicated = await prisma.template.create({
    data: {
      name: `${source.name} (Copy)`,
      slug: copySlug,
      category: source.category,
      categoryId: source.categoryId,
      description: source.description,
      coverImageUrl: source.coverImageUrl,
      price: source.price,
      previewColor: source.previewColor,
      accentColor: source.accentColor,
      fontFamily: source.fontFamily,
      defaultConfigJson: source.defaultConfigJson || undefined,
      isPremium: source.isPremium,
      isFeatured: false,
      isPublished: false,
      isArchived: false,
      version: 1,
      displayOrder: source.displayOrder + 1,
      ...(source.images.length > 0
        ? {
            images: {
              create: source.images.map((img, idx) => ({
                url: img.url,
                caption: img.caption || null,
                sortOrder: idx,
              })),
            },
          }
        : {}),
    },
    include: { templateCategory: true, images: true },
  });

  await logActivity({
    userId: req.user.id,
    action: "TEMPLATE_DUPLICATED",
    entityType: "Template",
    entityId: duplicated.id,
    ipAddress: req.ip,
  });

  invalidateCachePrefix("templates:");
  res.status(201).json({ success: true, data: duplicated });
});

export const archiveTemplate = asyncHandler(async (req, res) => {
  const existing = await prisma.template.findUnique({ where: { id: req.params.id } });
  if (!existing) throw new ApiError(404, "Template not found");

  const updated = await prisma.template.update({
    where: { id: existing.id },
    data: { isArchived: true, isPublished: false, isFeatured: false },
    include: { templateCategory: true, images: true },
  });

  await logActivity({
    userId: req.user.id,
    action: "TEMPLATE_ARCHIVED",
    entityType: "Template",
    entityId: updated.id,
    ipAddress: req.ip,
  });

  invalidateCachePrefix("templates:");
  res.json({ success: true, data: updated });
});

export const restoreTemplate = asyncHandler(async (req, res) => {
  const existing = await prisma.template.findUnique({ where: { id: req.params.id } });
  if (!existing) throw new ApiError(404, "Template not found");

  const updated = await prisma.template.update({
    where: { id: existing.id },
    data: { isArchived: false },
    include: { templateCategory: true, images: true },
  });

  await logActivity({
    userId: req.user.id,
    action: "TEMPLATE_RESTORED",
    entityType: "Template",
    entityId: updated.id,
    ipAddress: req.ip,
  });

  invalidateCachePrefix("templates:");
  res.json({ success: true, data: updated });
});

export const deleteTemplate = asyncHandler(async (req, res) => {
  const existing = await prisma.template.findUnique({
    where: { id: req.params.id },
    include: { _count: { select: { invitations: true } } },
  });
  if (!existing) throw new ApiError(404, "Template not found");

  if (existing._count.invitations > 0) {
    await prisma.template.update({
      where: { id: existing.id },
      data: { isActive: false, isPublished: false },
    });
  } else {
    await prisma.template.delete({ where: { id: existing.id } });
  }

  await logActivity({
    userId: req.user.id,
    action: "TEMPLATE_DELETED",
    entityType: "Template",
    entityId: existing.id,
    ipAddress: req.ip,
  });

  invalidateCachePrefix("templates:");
  res.json({ success: true, message: "Template removed" });
});

// Admin: Category CRUD
export const listAdminCategories = asyncHandler(async (req, res) => {
  const categories = await prisma.templateCategory.findMany({
    include: { _count: { select: { templates: true } } },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
  });
  res.json({ success: true, data: categories });
});

export const createCategory = asyncHandler(async (req, res) => {
  const { name, description, sortOrder } = req.body;
  if (!name || String(name).trim().length < 2) {
    throw new ApiError(400, "Category name is required");
  }

  const slug = slugify(name);
  const category = await prisma.templateCategory.create({
    data: {
      name: String(name).trim(),
      slug,
      description: description || null,
      sortOrder: Number(sortOrder) || 0,
    },
  });

  invalidateCachePrefix("templates:");
  res.status(201).json({ success: true, data: category });
});

export const updateCategory = asyncHandler(async (req, res) => {
  const { name, description, sortOrder, isActive } = req.body;
  const updated = await prisma.templateCategory.update({
    where: { id: req.params.id },
    data: {
      ...(name !== undefined ? { name: String(name).trim(), slug: slugify(name) } : {}),
      ...(description !== undefined ? { description: description || null } : {}),
      ...(sortOrder !== undefined ? { sortOrder: Number(sortOrder) || 0 } : {}),
      ...(isActive !== undefined ? { isActive: Boolean(isActive) } : {}),
    },
  });

  invalidateCachePrefix("templates:");
  res.json({ success: true, data: updated });
});

export const deleteCategory = asyncHandler(async (req, res) => {
  await prisma.templateCategory.delete({ where: { id: req.params.id } });
  invalidateCachePrefix("templates:");
  res.json({ success: true, message: "Category deleted" });
});

// Admin: Template Image Upload to Cloudflare R2
export const uploadTemplateImage = asyncHandler(async (req, res) => {
  if (!req.file) throw new ApiError(400, "No image uploaded");
  if (!ALLOWED_IMAGE_TYPES.has(req.file.mimetype)) {
    throw new ApiError(400, "Invalid image format. Allowed: JPEG, PNG, WEBP, GIF");
  }
  if (!isR2Configured()) {
    throw new ApiError(
      503,
      "Cloudflare R2 is not configured. Add R2 credentials in backend/.env or paste an image URL."
    );
  }

  const ext = path.extname(req.file.originalname) || ".jpg";
  const objectKey = `templates/${crypto.randomUUID()}${ext}`;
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
    data: { url: `${baseUrl}/${objectKey}`, objectKey },
  });
});

// Admin: Template Background Song Upload to Cloudflare R2
export const uploadTemplateAudio = asyncHandler(async (req, res) => {
  if (!req.file) throw new ApiError(400, "No audio file uploaded");
  if (!ALLOWED_AUDIO_TYPES.has(req.file.mimetype)) {
    throw new ApiError(
      400,
      "Invalid audio format. Allowed: MP3, WAV, M4A, AAC, OGG, WEBM"
    );
  }
  if (!isR2Configured()) {
    throw new ApiError(
      503,
      "Cloudflare R2 is not configured. Add R2 credentials in backend/.env or paste an audio URL."
    );
  }

  const ext = path.extname(req.file.originalname) || ".mp3";
  const objectKey = `templates/audio/${crypto.randomUUID()}${ext}`;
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

  // Record original filename in media table so admins can pick from uploaded songs cleanly
  try {
    if (req.user?.id) {
      await prisma.media.create({
        data: {
          userId: req.user.id,
          purpose: "MUSIC",
          fileName: path.basename(req.file.originalname || `song${ext}`),
          mimeType: req.file.mimetype,
          sizeBytes: req.file.size || req.file.buffer?.length || 0,
          objectKey,
          url,
        },
      });
    }
  } catch (err) {
    console.warn("[uploadTemplateAudio] Could not record media metadata:", err.message);
  }

  res.status(201).json({
    success: true,
    data: {
      url,
      objectKey,
      fileName: path.basename(req.file.originalname || `song${ext}`),
    },
  });
});

// Admin: List uploaded background songs (from Media table, R2 templates/audio/, and existing templates)
export const listTemplateAudio = asyncHandler(async (_req, res) => {
  const byUrl = new Map();

  // 1. Saved MUSIC records (have original human-readable filenames)
  const mediaSongs = await prisma.media.findMany({
    where: { purpose: "MUSIC" },
    orderBy: { createdAt: "desc" },
    take: 100,
    select: {
      id: true,
      url: true,
      fileName: true,
      objectKey: true,
      sizeBytes: true,
      createdAt: true,
    },
  });

  for (const item of mediaSongs) {
    if (!item.url) continue;
    byUrl.set(item.url, {
      id: item.id,
      url: item.url,
      fileName: item.fileName || path.basename(item.objectKey || item.url),
      objectKey: item.objectKey,
      sizeBytes: item.sizeBytes || 0,
      createdAt: item.createdAt,
      source: "upload",
    });
  }

  // 2. Also include any older audio files in R2 templates/audio/ not yet recorded in Media
  if (isR2Configured()) {
    try {
      const r2 = getR2Client();
      const baseUrl = env.r2.publicUrl
        ? env.r2.publicUrl.replace(/\/+$/, "")
        : `https://${env.r2.accountId}.r2.cloudflarestorage.com/${env.r2.bucketName}`;
      const listed = await r2.send(
        new ListObjectsV2Command({
          Bucket: env.r2.bucketName,
          Prefix: "templates/audio/",
          MaxKeys: 100,
        })
      );
      for (const obj of listed.Contents || []) {
        if (!obj.Key || obj.Key.endsWith("/")) continue;
        const url = `${baseUrl}/${obj.Key}`;
        if (!byUrl.has(url)) {
          byUrl.set(url, {
            id: obj.Key,
            url,
            fileName: path.basename(obj.Key),
            objectKey: obj.Key,
            sizeBytes: obj.Size || 0,
            createdAt: obj.LastModified || null,
            source: "r2",
          });
        }
      }
    } catch (err) {
      console.warn("[listTemplateAudio] R2 list warning:", err.message);
    }
  }

  // 3. Include songs already assigned to any template's defaultConfigJson
  const templates = await prisma.template.findMany({
    select: { name: true, defaultConfigJson: true, updatedAt: true },
  });
  for (const tpl of templates) {
    const musicUrl = tpl.defaultConfigJson?.musicUrl;
    if (typeof musicUrl === "string" && musicUrl.trim() && !byUrl.has(musicUrl.trim())) {
      const cleanUrl = musicUrl.trim();
      byUrl.set(cleanUrl, {
        id: cleanUrl,
        url: cleanUrl,
        fileName: `${tpl.name} (${path.basename(cleanUrl.split("?")[0]) || "song"})`,
        objectKey: null,
        sizeBytes: 0,
        createdAt: tpl.updatedAt,
        source: "template",
      });
    }
  }

  res.json({
    success: true,
    data: Array.from(byUrl.values()),
  });
});
