import prisma from "../config/prisma.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { assertEventAccess } from "../utils/ownership.js";

export const listGiftsByEvent = asyncHandler(async (req, res) => {
  await assertEventAccess(req.params.eventId, req.user);

  const gifts = await prisma.giftRecord.findMany({
    where: { eventId: req.params.eventId },
    include: {
      guest: { select: { id: true, fullName: true } },
    },
    orderBy: { receivedAt: "desc" },
  });

  const summary = gifts.reduce(
    (acc, g) => {
      if (g.giftType === "CASH") {
        if (g.currency === "USD") acc.totalUsd += Number(g.amount);
        if (g.currency === "KHR") acc.totalKhr += Number(g.amount);
      } else {
        acc.itemCount += 1;
      }
      return acc;
    },
    { totalUsd: 0, totalKhr: 0, itemCount: 0 }
  );

  res.json({ success: true, data: { gifts, summary } });
});

export const createGift = asyncHandler(async (req, res) => {
  await assertEventAccess(req.body.eventId, req.user);

  const gift = await prisma.giftRecord.create({
    data: {
      eventId: req.body.eventId,
      guestId: req.body.guestId || null,
      giverName: req.body.giverName,
      amount: req.body.amount ?? 0,
      currency: req.body.currency || "USD",
      giftType: req.body.giftType || "CASH",
      itemDescription: req.body.itemDescription || null,
      notes: req.body.notes || null,
      receivedAt: req.body.receivedAt ? new Date(req.body.receivedAt) : new Date(),
    },
  });

  res.status(201).json({ success: true, data: gift });
});

export const updateGift = asyncHandler(async (req, res) => {
  const existing = await prisma.giftRecord.findUnique({ where: { id: req.params.id } });
  if (!existing) throw new ApiError(404, "Gift record not found");

  await assertEventAccess(existing.eventId, req.user);

  const data = { ...req.body };
  if (data.receivedAt) data.receivedAt = new Date(data.receivedAt);

  const updated = await prisma.giftRecord.update({
    where: { id: existing.id },
    data,
  });

  res.json({ success: true, data: updated });
});

export const deleteGift = asyncHandler(async (req, res) => {
  const existing = await prisma.giftRecord.findUnique({ where: { id: req.params.id } });
  if (!existing) throw new ApiError(404, "Gift record not found");

  await assertEventAccess(existing.eventId, req.user);

  await prisma.giftRecord.delete({ where: { id: existing.id } });
  res.json({ success: true, message: "Gift record deleted" });
});
