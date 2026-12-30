import prisma from "../config/prisma.js";
import { logActivity } from "../utils/activityLog.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { getCached, invalidateCachePrefix, setCached } from "../utils/cache.js";
import {
  generatePackageId,
  getAllPricingPackages,
  resolvePackageTemplateIds,
  savePricingPackages,
  slugifyPackage,
} from "../utils/pricingPackages.js";

const VALID_STATUSES = ["PUBLISHED", "DRAFT", "ARCHIVED"];
const VALID_BILLING = ["ONE_TIME", "SUBSCRIPTION"];
const VALID_ACCESS_MODES = ["SPECIFIC", "INHERITED", "ALL"];

function normalizeFeatures(rawFeatures) {
  if (!Array.isArray(rawFeatures)) return [];
  return rawFeatures
    .map((f, idx) => ({
      id: String(f?.id || `feat-${Date.now()}-${idx}`),
      text: String(f?.text || "").trim(),
      textKm: String(f?.textKm || "").trim(),
      included: f?.included !== false,
      inherited: Boolean(f?.inherited),
    }))
    .filter((f) => f.text || f.textKm);
}

function enrichPackage(pkg, allPackages, templates) {
  const resolvedSet = resolvePackageTemplateIds(pkg, allPackages, templates);
  const resolvedIds = Array.from(resolvedSet);
  return {
    ...pkg,
    assignedCount: Array.isArray(pkg.templateIds) ? pkg.templateIds.length : 0,
    resolvedTemplateCount: resolvedIds.length,
    resolvedTemplateIds: resolvedIds,
  };
}

export const listPublicPricingPackages = asyncHandler(async (req, res) => {
  const cacheKey = "public_pricing_packages_v2";
  const cached = getCached(cacheKey);
  res.set("Cache-Control", "public, max-age=60, stale-while-revalidate=300");
  if (cached !== undefined) {
    return res.json({ success: true, data: cached });
  }

  const [packages, templates] = await Promise.all([
    getAllPricingPackages(),
    prisma.template.findMany({
      where: { isActive: true, isArchived: false },
      orderBy: [{ displayOrder: "asc" }, { createdAt: "desc" }],
      select: {
        id: true,
        name: true,
        slug: true,
        category: true,
        coverImageUrl: true,
        isPublished: true,
        isArchived: true,
        isActive: true,
        isPremium: true,
        price: true,
      },
    }),
  ]);

  const templateMap = new Map(templates.map((tpl) => [tpl.id, tpl]));

  const published = packages
    .filter((p) => p.status === "PUBLISHED")
    .sort((a, b) => Number(a.displayOrder || 0) - Number(b.displayOrder || 0))
    .map((pkg) => {
      const resolvedIds = resolvePackageTemplateIds(pkg, packages, templates);
      const includedTemplates = Array.from(resolvedIds)
        .map((id) => templateMap.get(id))
        .filter(Boolean)
        .map((tpl) => ({
          id: tpl.id,
          name: tpl.name,
          slug: tpl.slug,
          category: tpl.category || "",
          coverImageUrl: tpl.coverImageUrl || "",
          isPremium: Boolean(tpl.isPremium),
          price: Number(tpl.price || 0),
        }));
      return {
        id: pkg.id,
        name: pkg.name,
        slug: pkg.slug,
        price: Number(pkg.price || 0),
        currency: pkg.currency || "USD",
        billingType: pkg.billingType || "ONE_TIME",
        badge: pkg.badge || "",
        description: pkg.description || "",
        descriptionKm: pkg.descriptionKm || "",
        featured: Boolean(pkg.featured || (pkg.badge && pkg.badge.toLowerCase().includes("popular"))),
        accessMode: pkg.accessMode || "SPECIFIC",
        includeFutureTemplates: Boolean(pkg.includeFutureTemplates),
        templateCount: includedTemplates.length,
        includedTemplates,
        features: Array.isArray(pkg.features) ? pkg.features : [],
        displayOrder: Number(pkg.displayOrder || 0),
      };
    });

  setCached(cacheKey, published, 60 * 1000);
  res.json({ success: true, data: published });
});

export const listAdminPricingPackages = asyncHandler(async (req, res) => {
  const [packages, templates, eventCategories] = await Promise.all([
    getAllPricingPackages(),
    prisma.template.findMany({
      where: { isActive: true },
      orderBy: [{ displayOrder: "asc" }, { createdAt: "desc" }],
      select: {
        id: true,
        name: true,
        slug: true,
        category: true,
        description: true,
        coverImageUrl: true,
        isPublished: true,
        isArchived: true,
        isActive: true,
        isPremium: true,
        price: true,
        templateCategory: { select: { id: true, name: true, slug: true } },
        eventTypes: {
          orderBy: { sortOrder: "asc" },
          select: { id: true, nameEn: true, nameKm: true, slug: true, sortOrder: true },
        },
      },
    }),
    prisma.eventType.findMany({
      orderBy: [{ sortOrder: "asc" }, { nameEn: "asc" }],
      select: { id: true, nameEn: true, nameKm: true, slug: true, sortOrder: true, isActive: true },
    }),
  ]);

  const sorted = [...packages].sort(
    (a, b) => Number(a.displayOrder || 0) - Number(b.displayOrder || 0)
  );
  const enriched = sorted.map((pkg) => enrichPackage(pkg, sorted, templates));

  const stats = {
    total: sorted.length,
    published: sorted.filter((p) => p.status === "PUBLISHED").length,
    draft: sorted.filter((p) => p.status === "DRAFT").length,
    archived: sorted.filter((p) => p.status === "ARCHIVED").length,
  };

  res.json({
    success: true,
    data: {
      packages: enriched,
      stats,
      templates,
      eventCategories,
    },
  });
});

export const createAdminPricingPackage = asyncHandler(async (req, res) => {
  const name = String(req.body.name || "").trim();
  if (!name) throw new ApiError(400, "Package name is required");

  const slug = slugifyPackage(req.body.slug || name);
  if (!slug) throw new ApiError(400, "Valid package slug is required");

  const price = Number(req.body.price);
  if (!Number.isFinite(price) || price < 0) {
    throw new ApiError(400, "Price must be a valid non-negative number");
  }

  const packages = await getAllPricingPackages();
  if (packages.some((p) => p.slug === slug)) {
    throw new ApiError(409, `A package with slug "${slug}" already exists`);
  }

  const billingType = VALID_BILLING.includes(req.body.billingType)
    ? req.body.billingType
    : "ONE_TIME";
  const status = VALID_STATUSES.includes(req.body.status) ? req.body.status : "DRAFT";
  const accessMode = VALID_ACCESS_MODES.includes(req.body.accessMode)
    ? req.body.accessMode
    : "SPECIFIC";

  const rawTemplateIds = Array.isArray(req.body.templateIds)
    ? Array.from(new Set(req.body.templateIds.map(String).filter(Boolean)))
    : [];

  let validTemplateIds = [];
  if (rawTemplateIds.length > 0) {
    const found = await prisma.template.findMany({
      where: { id: { in: rawTemplateIds }, isActive: true },
      select: { id: true },
    });
    validTemplateIds = found.map((t) => t.id);
  }

  const now = new Date().toISOString();
  const nextPkg = {
    id: generatePackageId(),
    name,
    slug,
    price: Number(price.toFixed(2)),
    currency: String(req.body.currency || "USD").toUpperCase(),
    billingType,
    badge: String(req.body.badge || "").trim().slice(0, 40),
    description: String(req.body.description || "").trim(),
    descriptionKm: String(req.body.descriptionKm || "").trim(),
    status,
    displayOrder: Number(req.body.displayOrder) || packages.length + 1,
    featured: Boolean(req.body.featured),
    accessMode,
    inheritFromSlug: req.body.inheritFromSlug ? String(req.body.inheritFromSlug) : null,
    includeFutureTemplates: Boolean(req.body.includeFutureTemplates),
    templateIds: validTemplateIds,
    features: normalizeFeatures(req.body.features),
    createdAt: now,
    updatedAt: now,
  };

  await savePricingPackages([...packages, nextPkg]);
  invalidateCachePrefix("public_pricing");

  await logActivity({
    userId: req.user.id,
    action: "ADMIN_CREATE_PRICING_PACKAGE",
    entityType: "PricingPackage",
    entityId: nextPkg.id,
    metadata: { name: nextPkg.name, slug: nextPkg.slug, price: nextPkg.price },
    ipAddress: req.ip,
  });

  res.status(201).json({ success: true, data: nextPkg, message: "Package created successfully" });
});

export const updateAdminPricingPackage = asyncHandler(async (req, res) => {
  const packages = await getAllPricingPackages();
  const idx = packages.findIndex((p) => p.id === req.params.id);
  if (idx === -1) throw new ApiError(404, "Package not found");

  const existing = packages[idx];
  const name = req.body.name !== undefined ? String(req.body.name).trim() : existing.name;
  if (!name) throw new ApiError(400, "Package name is required");

  const slug =
    req.body.slug !== undefined ? slugifyPackage(req.body.slug || name) : existing.slug;
  if (!slug) throw new ApiError(400, "Valid package slug is required");
  if (packages.some((p, i) => i !== idx && p.slug === slug)) {
    throw new ApiError(409, `A package with slug "${slug}" already exists`);
  }

  const price = req.body.price !== undefined ? Number(req.body.price) : Number(existing.price);
  if (!Number.isFinite(price) || price < 0) {
    throw new ApiError(400, "Price must be a valid non-negative number");
  }

  const billingType =
    req.body.billingType && VALID_BILLING.includes(req.body.billingType)
      ? req.body.billingType
      : existing.billingType;
  const status =
    req.body.status && VALID_STATUSES.includes(req.body.status)
      ? req.body.status
      : existing.status;
  const accessMode =
    req.body.accessMode && VALID_ACCESS_MODES.includes(req.body.accessMode)
      ? req.body.accessMode
      : existing.accessMode;

  let validTemplateIds = Array.isArray(existing.templateIds) ? existing.templateIds : [];
  if (Array.isArray(req.body.templateIds)) {
    const rawIds = Array.from(new Set(req.body.templateIds.map(String).filter(Boolean)));
    if (rawIds.length > 0) {
      const found = await prisma.template.findMany({
        where: { id: { in: rawIds }, isActive: true },
        select: { id: true },
      });
      validTemplateIds = found.map((t) => t.id);
    } else {
      validTemplateIds = [];
    }
  }

  const updated = {
    ...existing,
    name,
    slug,
    price: Number(price.toFixed(2)),
    currency:
      req.body.currency !== undefined
        ? String(req.body.currency || "USD").toUpperCase()
        : existing.currency,
    billingType,
    badge:
      req.body.badge !== undefined
        ? String(req.body.badge || "").trim().slice(0, 40)
        : existing.badge,
    description:
      req.body.description !== undefined
        ? String(req.body.description || "").trim()
        : existing.description,
    descriptionKm:
      req.body.descriptionKm !== undefined
        ? String(req.body.descriptionKm || "").trim()
        : existing.descriptionKm,
    status,
    displayOrder:
      req.body.displayOrder !== undefined
        ? Number(req.body.displayOrder) || 0
        : existing.displayOrder,
    featured:
      req.body.featured !== undefined ? Boolean(req.body.featured) : existing.featured,
    accessMode,
    inheritFromSlug:
      req.body.inheritFromSlug !== undefined
        ? req.body.inheritFromSlug
          ? String(req.body.inheritFromSlug)
          : null
        : existing.inheritFromSlug,
    includeFutureTemplates:
      req.body.includeFutureTemplates !== undefined
        ? Boolean(req.body.includeFutureTemplates)
        : existing.includeFutureTemplates,
    templateIds: validTemplateIds,
    features:
      req.body.features !== undefined
        ? normalizeFeatures(req.body.features)
        : existing.features,
    updatedAt: new Date().toISOString(),
  };

  // Prevent self-inheritance loop
  if (updated.inheritFromSlug === updated.slug) {
    updated.inheritFromSlug = null;
  }

  const nextPackages = [...packages];
  nextPackages[idx] = updated;
  await savePricingPackages(nextPackages);
  invalidateCachePrefix("public_pricing");

  await logActivity({
    userId: req.user.id,
    action: "ADMIN_UPDATE_PRICING_PACKAGE",
    entityType: "PricingPackage",
    entityId: updated.id,
    metadata: {
      name: updated.name,
      price: updated.price,
      accessMode: updated.accessMode,
      assignedTemplatesCount: updated.templateIds.length,
    },
    ipAddress: req.ip,
  });

  res.json({ success: true, data: updated, message: "Package updated successfully" });
});

export const duplicateAdminPricingPackage = asyncHandler(async (req, res) => {
  const packages = await getAllPricingPackages();
  const source = packages.find((p) => p.id === req.params.id);
  if (!source) throw new ApiError(404, "Package not found");

  let copySlug = `${source.slug}-copy`;
  let counter = 2;
  while (packages.some((p) => p.slug === copySlug)) {
    copySlug = `${source.slug}-copy-${counter}`;
    counter += 1;
  }

  const now = new Date().toISOString();
  const copy = {
    ...source,
    id: generatePackageId(),
    name: `${source.name} (Copy)`,
    slug: copySlug,
    status: "DRAFT",
    featured: false,
    displayOrder: packages.length + 1,
    createdAt: now,
    updatedAt: now,
  };

  await savePricingPackages([...packages, copy]);
  invalidateCachePrefix("public_pricing");

  await logActivity({
    userId: req.user.id,
    action: "ADMIN_DUPLICATE_PRICING_PACKAGE",
    entityType: "PricingPackage",
    entityId: copy.id,
    metadata: { sourceId: source.id, name: copy.name },
    ipAddress: req.ip,
  });

  res.status(201).json({ success: true, data: copy, message: "Package duplicated as draft" });
});

export const updateAdminPricingPackageStatus = asyncHandler(async (req, res) => {
  const nextStatus = String(req.body.status || "").toUpperCase();
  if (!VALID_STATUSES.includes(nextStatus)) {
    throw new ApiError(400, "Status must be PUBLISHED, DRAFT, or ARCHIVED");
  }

  const packages = await getAllPricingPackages();
  const idx = packages.findIndex((p) => p.id === req.params.id);
  if (idx === -1) throw new ApiError(404, "Package not found");

  const updated = {
    ...packages[idx],
    status: nextStatus,
    updatedAt: new Date().toISOString(),
  };

  const nextPackages = [...packages];
  nextPackages[idx] = updated;
  await savePricingPackages(nextPackages);
  invalidateCachePrefix("public_pricing");

  await logActivity({
    userId: req.user.id,
    action: "ADMIN_UPDATE_PRICING_STATUS",
    entityType: "PricingPackage",
    entityId: updated.id,
    metadata: { name: updated.name, status: nextStatus },
    ipAddress: req.ip,
  });

  res.json({ success: true, data: updated, message: `Package marked as ${nextStatus.toLowerCase()}` });
});

export const deleteAdminPricingPackage = asyncHandler(async (req, res) => {
  const packages = await getAllPricingPackages();
  const target = packages.find((p) => p.id === req.params.id);
  if (!target) throw new ApiError(404, "Package not found");

  const nextPackages = packages.filter((p) => p.id !== req.params.id);
  await savePricingPackages(nextPackages);
  invalidateCachePrefix("public_pricing");

  await logActivity({
    userId: req.user.id,
    action: "ADMIN_DELETE_PRICING_PACKAGE",
    entityType: "PricingPackage",
    entityId: target.id,
    metadata: { name: target.name, slug: target.slug },
    ipAddress: req.ip,
  });

  res.json({ success: true, message: "Package deleted" });
});
