import bcrypt from "bcryptjs";
import prisma from "../config/prisma.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { logActivity } from "../utils/activityLog.js";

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
  const customers = await prisma.user.findMany({
    where: { role: "CUSTOMER" },
    select: {
      id: true,
      email: true,
      fullName: true,
      phone: true,
      isActive: true,
      createdAt: true,
      _count: { select: { events: true, payments: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  res.json({ success: true, data: customers });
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

  res.json({ success: true, data: setting });
});

export const listAllUsers = asyncHandler(async (req, res) => {
  const users = await prisma.user.findMany({
    select: {
      id: true,
      email: true,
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
  const fullName = (req.body.fullName || "").trim();
  const phone = req.body.phone ? String(req.body.phone).trim() : null;
  const password = req.body.password || "";
  const role = req.body.role === "ADMIN" ? "ADMIN" : "CUSTOMER";

  if (!email || !fullName || password.length < 6) {
    throw new ApiError(400, "Full name, valid email, and password (min 6 chars) are required");
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    throw new ApiError(409, "An account with this email already exists");
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const created = await prisma.user.create({
    data: {
      email,
      fullName,
      phone,
      passwordHash,
      role,
    },
    select: {
      id: true,
      email: true,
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
    metadata: { role: created.role, email: created.email },
    ipAddress: req.ip,
  });

  res.status(201).json({ success: true, data: created });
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
