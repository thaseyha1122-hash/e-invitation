import bcrypt from "bcryptjs";
import prisma from "../config/prisma.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { logActivity } from "../utils/activityLog.js";
import { invalidateCacheKey } from "../utils/cache.js";
import {
  getCustomerAssignedTemplateIds,
  getTemplateAccessMap,
  setCustomerAssignedTemplateIds,
} from "../utils/templateAccess.js";
import {
  generateUniqueUsername,
  isValidUsername,
  normalizeUsername,
} from "../utils/username.js";

export const getPlatformStats = asyncHandler(async (req, res) => {
  const [
    totalCustomers,
    activeCustomers,
    totalEvents,
    draftEvents,
    publishedInvitations,
    totalRsvps,
    pendingPaymentsCount,
    paidPayments,
  ] = await Promise.all([
    prisma.user.count({ where: { role: "CUSTOMER" } }),
    prisma.user.count({ where: { role: "CUSTOMER", isActive: true } }),
    prisma.event.count(),
    prisma.event.count({ where: { status: "DRAFT" } }),
    prisma.invitation.count({ where: { isPublished: true } }),
    prisma.rSVP.count(),
    prisma.payment.count({ where: { status: "PENDING" } }),
    prisma.payment.aggregate({
      where: { status: "PAID" },
      _sum: { amount: true },
      _count: true,
    }),
  ]);

  res.json({
    success: true,
    data: {
      totalCustomers,
      activeCustomers,
      totalEvents,
      draftEvents,
      publishedInvitations,
      totalRsvps,
      pendingPaymentsCount,
      paidPaymentsCount: paidPayments._count,
      totalRevenueUsd: Number(paidPayments._sum.amount || 0),
    },
  });
});

export const listCustomers = asyncHandler(async (req, res) => {
  const [customers, activeTemplates, accessMap] = await Promise.all([
    prisma.user.findMany({
      where: { role: "CUSTOMER" },
      select: {
        id: true,
        email: true,
        username: true,
        fullName: true,
        phone: true,
        isActive: true,
        createdAt: true,
        _count: { select: { events: true, payments: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.template.findMany({
      where: { isActive: true, isArchived: false },
      select: { id: true, isPublished: true },
    }),
    getTemplateAccessMap(),
  ]);

  const activeIds = new Set(activeTemplates.map((t) => t.id));
  const publishedIds = activeTemplates.filter((t) => t.isPublished).map((t) => t.id);

  const enriched = customers.map((c) => {
    const rawAssigned = Array.isArray(accessMap[c.id]) ? accessMap[c.id] : [];
    const validAssigned = Array.from(new Set(rawAssigned.filter((id) => activeIds.has(id))));
    const usableSet = new Set([...publishedIds, ...validAssigned]);
    return {
      ...c,
      totalTemplatesCanUse: usableSet.size,
      assignedTemplatesCount: validAssigned.length,
    };
  });

  res.json({ success: true, data: enriched });
});

export const toggleCustomerStatus = asyncHandler(async (req, res) => {
  const user = await prisma.user.findUnique({ where: { id: req.params.id } });
  if (!user) throw new ApiError(404, "Customer not found");

  const updated = await prisma.user.update({
    where: { id: user.id },
    data: { isActive: Boolean(req.body.isActive) },
    select: { id: true, email: true, fullName: true, isActive: true },
  });

  res.json({ success: true, data: updated });
});

export const getCustomerDetails = asyncHandler(async (req, res) => {
  const customer = await prisma.user.findUnique({
    where: { id: req.params.id },
    select: {
      id: true,
      email: true,
      username: true,
      fullName: true,
      phone: true,
      role: true,
      isActive: true,
      createdAt: true,
      events: {
        include: {
          eventType: { select: { nameEn: true } },
          invitation: { select: { slug: true, isPublished: true } },
        },
        orderBy: { createdAt: "desc" },
      },
      payments: {
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!customer) throw new ApiError(404, "Customer not found");
  res.json({ success: true, data: customer });
});

export const deleteCustomer = asyncHandler(async (req, res) => {
  const user = await prisma.user.findUnique({ where: { id: req.params.id } });
  if (!user) throw new ApiError(404, "Customer not found");
  if (user.role === "ADMIN") {
    throw new ApiError(400, "Cannot delete an administrator account");
  }

  await prisma.user.delete({ where: { id: user.id } });
  res.json({ success: true, message: "Customer deleted successfully" });
});

export const listAllEvents = asyncHandler(async (req, res) => {
  const events = await prisma.event.findMany({
    include: {
      user: { select: { id: true, fullName: true, email: true } },
      eventType: true,
      invitation: { select: { id: true, slug: true, isPublished: true, viewCount: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  res.json({ success: true, data: events });
});

export const listAllPayments = asyncHandler(async (req, res) => {
  const payments = await prisma.payment.findMany({
    include: {
      user: { select: { id: true, fullName: true, email: true } },
      event: { select: { id: true, title: true } },
      subscription: true,
    },
    orderBy: { createdAt: "desc" },
  });

  res.json({ success: true, data: payments });
});

export const updatePaymentStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (!["PENDING", "PAID", "FAILED", "REFUNDED"].includes(status)) {
    throw new ApiError(400, "Invalid payment status");
  }

  const payment = await prisma.payment.findUnique({ where: { id: req.params.id } });
  if (!payment) throw new ApiError(404, "Payment not found");

  const updated = await prisma.$transaction(async (tx) => {
    const p = await tx.payment.update({
      where: { id: payment.id },
      data: {
        status,
        paidAt: status === "PAID" ? new Date() : payment.paidAt,
      },
    });

    if (status === "PAID" && payment.subscriptionId) {
      const startDate = new Date();
      const endDate = new Date();
      endDate.setFullYear(endDate.getFullYear() + 1);

      await tx.subscription.update({
        where: { id: payment.subscriptionId },
        data: { status: "ACTIVE", startDate, endDate },
      });
    }

    return p;
  });

  res.json({ success: true, data: updated });
});

export const getSettings = asyncHandler(async (req, res) => {
  const settings = await prisma.platformSetting.findMany();
  res.json({ success: true, data: settings });
});

export const upsertSetting = asyncHandler(async (req, res) => {
  const { key, valueJson } = req.body;
  if (!key) throw new ApiError(400, "Setting key is required");

  const setting = await prisma.platformSetting.upsert({
    where: { key },
    update: { valueJson },
    create: { key, valueJson },
  });

  if (key === "public_site") {
    invalidateCacheKey("public_site_settings");
  }

  res.json({ success: true, data: setting });
});

export const listAllUsers = asyncHandler(async (req, res) => {
  const users = await prisma.user.findMany({
    select: {
      id: true,
      email: true,
      username: true,
      fullName: true,
      phone: true,
      role: true,
      isActive: true,
      createdAt: true,
      _count: { select: { events: true, payments: true } },
    },
    orderBy: [{ role: "asc" }, { createdAt: "desc" }],
  });

  res.json({ success: true, data: users });
});

export const createUser = asyncHandler(async (req, res) => {
  const email = (req.body.email || "").trim().toLowerCase();
  const rawUsername = req.body.username ? String(req.body.username).trim() : "";
  const fullName = (req.body.fullName || "").trim();
  const phone = req.body.phone ? String(req.body.phone).trim() : null;
  const password = req.body.password || "";
  const role = req.body.role === "ADMIN" ? "ADMIN" : "CUSTOMER";

  if (!email || !fullName || password.length < 6) {
    throw new ApiError(400, "Full name, valid email, and password (min 6 chars) are required");
  }

  let username = null;
  if (rawUsername) {
    username = normalizeUsername(rawUsername);
    if (!isValidUsername(username)) {
      throw new ApiError(
        400,
        "Username must be 3–30 characters (lowercase letters, numbers, ., _, -)"
      );
    }
    const existingUsername = await prisma.user.findFirst({
      where: { username: { equals: username, mode: "insensitive" } },
    });
    if (existingUsername) {
      throw new ApiError(409, "An account with this username already exists");
    }
  } else {
    username = await generateUniqueUsername(prisma, fullName, email.split("@")[0]);
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    throw new ApiError(409, "An account with this email already exists");
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const created = await prisma.user.create({
    data: {
      email,
      username,
      fullName,
      phone,
      passwordHash,
      role,
    },
    select: {
      id: true,
      email: true,
      username: true,
      fullName: true,
      phone: true,
      role: true,
      isActive: true,
      createdAt: true,
      _count: { select: { events: true, payments: true } },
    },
  });

  await logActivity({
    userId: req.user.id,
    action: "USER_CREATED_BY_ADMIN",
    entityType: "User",
    entityId: created.id,
    metadata: { role: created.role, email: created.email, username: created.username },
    ipAddress: req.ip,
  });

  res.status(201).json({ success: true, data: created });
});

export const updateUser = asyncHandler(async (req, res) => {
  const target = await prisma.user.findUnique({ where: { id: req.params.id } });
  if (!target) throw new ApiError(404, "User not found");

  const fullName =
    req.body.fullName !== undefined ? String(req.body.fullName).trim() : target.fullName;
  const email =
    req.body.email !== undefined ? String(req.body.email).trim().toLowerCase() : target.email;
  const phone =
    req.body.phone !== undefined ? String(req.body.phone).trim() || null : target.phone;

  let username = target.username;
  if (req.body.username !== undefined) {
    const rawUsername = String(req.body.username ?? "").trim();
    if (!rawUsername) {
      username = null;
    } else {
      username = normalizeUsername(rawUsername);
      if (!isValidUsername(username)) {
        throw new ApiError(
          400,
          "Username must be 3–30 characters using lowercase letters, numbers, dots, underscores, or hyphens."
        );
      }
    }
  }

  if (!fullName) {
    throw new ApiError(400, "Full name is required");
  }
  if (!email) {
    throw new ApiError(400, "Email is required");
  }

  if (email !== target.email) {
    const existingEmail = await prisma.user.findUnique({ where: { email } });
    if (existingEmail && existingEmail.id !== target.id) {
      throw new ApiError(409, "An account with this email already exists");
    }
  }

  if (username && username.toLowerCase() !== (target.username || "").toLowerCase()) {
    const existingUsername = await prisma.user.findFirst({
      where: {
        username: { equals: username, mode: "insensitive" },
        NOT: { id: target.id },
      },
    });
    if (existingUsername) {
      throw new ApiError(409, "This username is already taken");
    }
  }

  let updated;
  try {
    updated = await prisma.user.update({
      where: { id: target.id },
      data: { fullName, email, username, phone },
      select: {
        id: true,
        email: true,
        username: true,
        fullName: true,
        phone: true,
        role: true,
        isActive: true,
        createdAt: true,
      },
    });
  } catch (err) {
    if (err?.code === "P2002" && err?.meta?.target?.includes?.("username")) {
      throw new ApiError(409, "This username is already taken");
    }
    throw err;
  }

  await logActivity({
    userId: req.user.id,
    action: "ADMIN_UPDATE_USER",
    entityType: "User",
    entityId: target.id,
    metadata: {
      email: updated.email,
      fullName: updated.fullName,
      previousUsername: target.username,
      username: updated.username,
    },
    ipAddress: req.ip,
  });

  res.json({ success: true, data: updated, message: "User information updated" });
});

export const resetUserPassword = asyncHandler(async (req, res) => {
  const newPassword = String(req.body.password || "");
  if (newPassword.length < 6) {
    throw new ApiError(400, "New password must be at least 6 characters");
  }

  const target = await prisma.user.findUnique({ where: { id: req.params.id } });
  if (!target) throw new ApiError(404, "User not found");

  const passwordHash = await bcrypt.hash(newPassword, 12);
  await prisma.user.update({
    where: { id: target.id },
    data: { passwordHash },
  });

  await logActivity({
    userId: req.user.id,
    action: "ADMIN_RESET_USER_PASSWORD",
    entityType: "User",
    entityId: target.id,
    metadata: { targetEmail: target.email },
    ipAddress: req.ip,
  });

  res.json({ success: true, message: "Password updated successfully" });
});

export const updateUserRole = asyncHandler(async (req, res) => {
  const { role } = req.body;
  if (!["ADMIN", "CUSTOMER"].includes(role)) {
    throw new ApiError(400, "Role must be ADMIN or CUSTOMER");
  }

  const target = await prisma.user.findUnique({ where: { id: req.params.id } });
  if (!target) throw new ApiError(404, "User not found");

  if (target.id === req.user.id && role !== "ADMIN") {
    throw new ApiError(400, "You cannot remove your own administrator role");
  }

  const updated = await prisma.user.update({
    where: { id: target.id },
    data: { role },
    select: {
      id: true,
      email: true,
      username: true,
      fullName: true,
      phone: true,
      role: true,
      isActive: true,
      createdAt: true,
    },
  });

  await logActivity({
    userId: req.user.id,
    action: "USER_ROLE_UPDATED",
    entityType: "User",
    entityId: updated.id,
    metadata: { previousRole: target.role, newRole: role },
    ipAddress: req.ip,
  });

  res.json({ success: true, data: updated });
});

export const listActivityLogs = asyncHandler(async (req, res) => {
  const logs = await prisma.activityLog.findMany({
    include: {
      user: { select: { id: true, fullName: true, email: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  res.json({ success: true, data: logs });
});

export const listAdminEventCategories = asyncHandler(async (req, res) => {
  const categories = await prisma.eventType.findMany({
    include: {
      recommendedTemplates: {
        select: { id: true, slug: true, name: true, category: true },
      },
      _count: { select: { events: true } },
    },
    orderBy: { sortOrder: "asc" },
  });

  res.json({ success: true, data: categories });
});

export const createAdminEventCategory = asyncHandler(async (req, res) => {
  const {
    slug,
    nameEn,
    nameKm,
    description,
    icon,
    coverImageUrl,
    presetJson,
    sortOrder,
    isActive,
    recommendedTemplateIds,
  } = req.body;

  if (!nameEn?.trim() || !slug?.trim()) {
    throw new ApiError(400, "Category English name and slug are required");
  }

  const normalizedSlug = slug.trim().toLowerCase().replace(/[^a-z0-9-]+/g, "-");
  const existing = await prisma.eventType.findUnique({ where: { slug: normalizedSlug } });
  if (existing) {
    throw new ApiError(409, "A category with this slug already exists");
  }

  const category = await prisma.eventType.create({
    data: {
      slug: normalizedSlug,
      nameEn: nameEn.trim(),
      nameKm: nameKm?.trim() || null,
      description: description?.trim() || null,
      icon: icon?.trim() || "Sparkles",
      coverImageUrl: coverImageUrl?.trim() || null,
      presetJson: presetJson || null,
      sortOrder: Number(sortOrder) || 0,
      isActive: isActive ?? true,
      ...(Array.isArray(recommendedTemplateIds)
        ? {
            recommendedTemplates: {
              connect: recommendedTemplateIds.map((id) => ({ id })),
            },
          }
        : {}),
    },
    include: {
      recommendedTemplates: { select: { id: true, slug: true, name: true } },
      _count: { select: { events: true } },
    },
  });

  res.status(201).json({ success: true, data: category });
});

export const updateAdminEventCategory = asyncHandler(async (req, res) => {
  const existing = await prisma.eventType.findUnique({ where: { id: req.params.id } });
  if (!existing) {
    throw new ApiError(404, "Event category not found");
  }

  const {
    slug,
    nameEn,
    nameKm,
    description,
    icon,
    coverImageUrl,
    presetJson,
    sortOrder,
    isActive,
    recommendedTemplateIds,
  } = req.body;

  const updated = await prisma.eventType.update({
    where: { id: existing.id },
    data: {
      ...(slug !== undefined
        ? { slug: slug.trim().toLowerCase().replace(/[^a-z0-9-]+/g, "-") }
        : {}),
      ...(nameEn !== undefined ? { nameEn: nameEn.trim() } : {}),
      ...(nameKm !== undefined ? { nameKm: nameKm?.trim() || null } : {}),
      ...(description !== undefined ? { description: description?.trim() || null } : {}),
      ...(icon !== undefined ? { icon: icon?.trim() || null } : {}),
      ...(coverImageUrl !== undefined ? { coverImageUrl: coverImageUrl?.trim() || null } : {}),
      ...(presetJson !== undefined ? { presetJson } : {}),
      ...(sortOrder !== undefined ? { sortOrder: Number(sortOrder) || 0 } : {}),
      ...(isActive !== undefined ? { isActive: Boolean(isActive) } : {}),
      ...(Array.isArray(recommendedTemplateIds)
        ? {
            recommendedTemplates: {
              set: recommendedTemplateIds.map((id) => ({ id })),
            },
          }
        : {}),
    },
    include: {
      recommendedTemplates: { select: { id: true, slug: true, name: true } },
      _count: { select: { events: true } },
    },
  });

  res.json({ success: true, data: updated });
});

export const deleteAdminEventCategory = asyncHandler(async (req, res) => {
  const existing = await prisma.eventType.findUnique({
    where: { id: req.params.id },
    include: { _count: { select: { events: true } } },
  });
  if (!existing) {
    throw new ApiError(404, "Event category not found");
  }
  if (existing._count.events > 0) {
    throw new ApiError(
      409,
      "Cannot delete a category that already has events. Disable it instead."
    );
  }

  await prisma.eventType.delete({ where: { id: existing.id } });
  res.json({ success: true, message: "Event category deleted" });
});

export const getCustomerTemplates = asyncHandler(async (req, res) => {
  const customerId = req.params.id;
  const customer = await prisma.user.findUnique({
    where: { id: customerId },
    select: {
      id: true,
      fullName: true,
      email: true,
      phone: true,
      role: true,
      isActive: true,
      createdAt: true,
    },
  });
  if (!customer) {
    throw new ApiError(404, "Customer not found");
  }

  const [allTemplates, assignedIds, customerInvitations] = await Promise.all([
    prisma.template.findMany({
      where: { isActive: true },
      include: {
        templateCategory: { select: { id: true, name: true, slug: true } },
        eventTypes: { select: { id: true, slug: true, nameEn: true, nameKm: true } },
      },
      orderBy: [{ displayOrder: "asc" }, { createdAt: "desc" }],
    }),
    getCustomerAssignedTemplateIds(customerId),
    prisma.invitation.findMany({
      where: { event: { userId: customerId } },
      select: { templateId: true, eventId: true },
    }),
  ]);

  const assignedSet = new Set(assignedIds);
  const usageCounts = new Map();
  for (const inv of customerInvitations) {
    usageCounts.set(inv.templateId, (usageCounts.get(inv.templateId) || 0) + 1);
  }

  const templates = allTemplates.map((tpl) => {
    const usageCount = usageCounts.get(tpl.id) || 0;
    return {
      ...tpl,
      isAssigned: assignedSet.has(tpl.id),
      isUsed: usageCount > 0,
      usageCount,
      isGloballyPublished: Boolean(tpl.isPublished && !tpl.isArchived),
    };
  });

  const stats = {
    totalTemplates: templates.length,
    usedCount: templates.filter((t) => t.isUsed).length,
    assignedCount: templates.filter((t) => t.isAssigned).length,
    unassignedCount: templates.filter((t) => !t.isAssigned).length,
  };

  res.json({
    success: true,
    data: { customer, templates, stats },
  });
});

export const assignCustomerTemplates = asyncHandler(async (req, res) => {
  const customerId = req.params.id;
  const rawIds = Array.isArray(req.body.templateIds) ? req.body.templateIds : [];
  if (rawIds.length === 0) {
    throw new ApiError(400, "Select at least one template to assign");
  }

  const [customer, validTemplates, currentIds] = await Promise.all([
    prisma.user.findUnique({
      where: { id: customerId },
      select: { id: true, fullName: true },
    }),
    prisma.template.findMany({
      where: { id: { in: rawIds.map(String) }, isActive: true },
      select: { id: true },
    }),
    getCustomerAssignedTemplateIds(customerId),
  ]);
  if (!customer) {
    throw new ApiError(404, "Customer not found");
  }

  const validIds = validTemplates.map((t) => t.id);
  if (validIds.length === 0) {
    throw new ApiError(400, "No valid active templates found");
  }

  const currentSet = new Set(currentIds);
  const newlyAdded = validIds.filter((id) => !currentSet.has(id));
  const mergedIds = await setCustomerAssignedTemplateIds(customerId, [...currentIds, ...validIds]);

  await logActivity({
    userId: req.user.id,
    action: "CUSTOMER_TEMPLATE_ASSIGNED",
    entityType: "User",
    entityId: customerId,
    metadataJson: { templateIds: newlyAdded, totalAssigned: mergedIds.length },
    ipAddress: req.ip,
  });

  res.json({
    success: true,
    message:
      newlyAdded.length > 0
        ? `Assigned ${newlyAdded.length} template${newlyAdded.length === 1 ? "" : "s"} to ${customer.fullName}.`
        : "Selected templates are already assigned.",
    data: { assignedTemplateIds: mergedIds, addedCount: newlyAdded.length },
  });
});

export const removeCustomerTemplateAccess = asyncHandler(async (req, res) => {
  const { id: customerId, templateId } = req.params;
  const [customer, currentIds] = await Promise.all([
    prisma.user.findUnique({
      where: { id: customerId },
      select: { id: true, fullName: true },
    }),
    getCustomerAssignedTemplateIds(customerId),
  ]);
  if (!customer) {
    throw new ApiError(404, "Customer not found");
  }

  const nextIds = currentIds.filter((id) => id !== templateId);
  await setCustomerAssignedTemplateIds(customerId, nextIds);

  await logActivity({
    userId: req.user.id,
    action: "CUSTOMER_TEMPLATE_REMOVED",
    entityType: "User",
    entityId: customerId,
    metadataJson: { templateId, remainingAssigned: nextIds.length },
    ipAddress: req.ip,
  });

  res.json({
    success: true,
    message: "Template access removed. Existing customer invitations remain untouched.",
    data: { assignedTemplateIds: nextIds },
  });
});
