import crypto from "node:crypto";
import prisma from "../config/prisma.js";
import asyncHandler from "../utils/asyncHandler.js";
import { assertEventAccess } from "../utils/ownership.js";

export const listMyPayments = asyncHandler(async (req, res) => {
  const where = req.user.role === "ADMIN" ? {} : { userId: req.user.id };

  const payments = await prisma.payment.findMany({
    where,
    include: {
      event: { select: { id: true, title: true } },
      subscription: { select: { id: true, plan: true, status: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  res.json({ success: true, data: payments });
});

export const createPayment = asyncHandler(async (req, res) => {
  if (req.body.eventId) {
    await assertEventAccess(req.body.eventId, req.user);
  }

  const payment = await prisma.payment.create({
    data: {
      userId: req.user.id,
      eventId: req.body.eventId || null,
      subscriptionId: req.body.subscriptionId || null,
      amount: req.body.amount,
      currency: req.body.currency || "USD",
      method: req.body.method,
      referenceCode: req.body.referenceCode || `EVR-${crypto.randomBytes(4).toString("hex").toUpperCase()}`,
      status: "PENDING",
      notes: req.body.notes || null,
    },
  });

  res.status(201).json({ success: true, data: payment });
});
