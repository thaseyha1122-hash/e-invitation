import crypto from "node:crypto";
import prisma from "../config/prisma.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { logActivity } from "../utils/activityLog.js";
import { assertEventAccess } from "../utils/ownership.js";

export const listGuestsByEvent = asyncHandler(async (req, res) => {
  await assertEventAccess(req.params.eventId, req.user);

  const guests = await prisma.guest.findMany({
    where: { eventId: req.params.eventId },
    include: {
      rsvps: {
        orderBy: { submittedAt: "desc" },
        take: 1,
      },
    },
    orderBy: { createdAt: "desc" },
  });

  const guestIds = guests.map((g) => g.id);
  const logs = guestIds.length
    ? await prisma.activityLog.findMany({
        where: {
          entityType: "Guest",
          entityId: { in: guestIds },
          action: { in: ["GUEST_INVITE_SENT", "GUEST_CHECKIN"] },
        },
        orderBy: { createdAt: "asc" },
      })
    : [];

  const sentMap = new Map();
  const checkInMap = new Map();
  for (const log of logs) {
    if (log.action === "GUEST_INVITE_SENT" && !sentMap.has(log.entityId)) {
      sentMap.set(log.entityId, log.createdAt);
    }
    if (log.action === "GUEST_CHECKIN" && !checkInMap.has(log.entityId)) {
      checkInMap.set(log.entityId, log.createdAt);
    }
  }

  const enriched = guests.map((g) => ({
    ...g,
    invitationSentAt: sentMap.get(g.id) || null,
    checkedInAt: checkInMap.get(g.id) || null,
  }));

  res.json({ success: true, data: enriched });
});

export const createGuest = asyncHandler(async (req, res) => {
  await assertEventAccess(req.body.eventId, req.user);

  const guest = await prisma.guest.create({
    data: {
      eventId: req.body.eventId,
      fullName: req.body.fullName,
      phone: req.body.phone || null,
      email: req.body.email || null,
      groupName: req.body.groupName || null,
      side: req.body.side || "OTHER",
      maxSeats: req.body.maxSeats || 1,
      notes: req.body.notes || null,
      inviteCode: crypto.randomBytes(6).toString("hex"),
    },
  });

  res.status(201).json({ success: true, data: guest });
});

export const importGuestsCsv = asyncHandler(async (req, res) => {
  const { eventId, guests } = req.body;
  if (!eventId || !Array.isArray(guests) || guests.length === 0) {
    throw new ApiError(400, "Event ID and at least one guest row are required");
  }

  await assertEventAccess(eventId, req.user);

  const created = await prisma.$transaction(
    guests
      .filter((g) => g?.fullName && String(g.fullName).trim())
      .slice(0, 200)
      .map((g) =>
        prisma.guest.create({
          data: {
            eventId,
            fullName: String(g.fullName).trim().slice(0, 120),
            phone: g.phone ? String(g.phone).trim().slice(0, 30) : null,
            email: g.email ? String(g.email).trim() : null,
            groupName: g.groupName ? String(g.groupName).trim().slice(0, 80) : null,
            side: ["GROOM", "BRIDE", "FAMILY", "FRIEND", "VIP", "OTHER"].includes(g.side)
              ? g.side
              : "OTHER",
            maxSeats: Math.min(50, Math.max(1, Number(g.maxSeats) || 1)),
            notes: g.notes ? String(g.notes).trim().slice(0, 500) : null,
            inviteCode: crypto.randomBytes(6).toString("hex"),
          },
        })
      )
  );

  res.status(201).json({ success: true, data: created });
});

export const markGuestInviteSent = asyncHandler(async (req, res) => {
  const guest = await prisma.guest.findUnique({ where: { id: req.params.id } });
  if (!guest) throw new ApiError(404, "Guest not found");

  await assertEventAccess(guest.eventId, req.user);

  const existingLog = await prisma.activityLog.findFirst({
    where: { entityType: "Guest", entityId: guest.id, action: "GUEST_INVITE_SENT" },
  });

  const sentAt =
    existingLog?.createdAt ||
    (
      await logActivity({
        userId: req.user.id,
        action: "GUEST_INVITE_SENT",
        entityType: "Guest",
        entityId: guest.id,
        metadata: { eventId: guest.eventId },
        ipAddress: req.ip,
      })
    )?.createdAt ||
    new Date();

  res.json({ success: true, data: { id: guest.id, invitationSentAt: sentAt } });
});

export const checkInGuest = asyncHandler(async (req, res) => {
  let guest = null;
  if (req.params.id) {
    guest = await prisma.guest.findUnique({ where: { id: req.params.id } });
  } else {
    const rawToken = String(req.body.token || "").trim();
    const token = rawToken.includes("/invite/")
      ? rawToken.split("/invite/").pop().split(/[?#]/)[0]
      : rawToken;
    if (!token) throw new ApiError(400, "Invitation token is required");
    guest = await prisma.guest.findUnique({ where: { inviteCode: token } });
  }

  if (!guest) {
    throw new ApiError(404, "Guest invitation token not found");
  }

  if (req.body.eventId && guest.eventId !== req.body.eventId) {
    throw new ApiError(400, "This QR code belongs to a different event");
  }

  await assertEventAccess(guest.eventId, req.user);

  const existingCheckIn = await prisma.activityLog.findFirst({
    where: { entityType: "Guest", entityId: guest.id, action: "GUEST_CHECKIN" },
  });

  if (existingCheckIn) {
    throw new ApiError(
      409,
      `${guest.fullName} is already checked in (${new Date(existingCheckIn.createdAt).toLocaleTimeString()})`
    );
  }

  const log = await logActivity({
    userId: req.user.id,
    action: "GUEST_CHECKIN",
    entityType: "Guest",
    entityId: guest.id,
    metadata: { eventId: guest.eventId, fullName: guest.fullName },
    ipAddress: req.ip,
  });

  res.json({
    success: true,
    message: `${guest.fullName} checked in successfully.`,
    data: {
      id: guest.id,
      fullName: guest.fullName,
      checkedInAt: log?.createdAt || new Date(),
    },
  });
});

export const updateGuest = asyncHandler(async (req, res) => {
  const existing = await prisma.guest.findUnique({ where: { id: req.params.id } });
  if (!existing) {
    throw new ApiError(404, "Guest not found");
  }

  await assertEventAccess(existing.eventId, req.user);

  const { rsvpStatus, ...guestFields } = req.body;

  const updated = await prisma.guest.update({
    where: { id: existing.id },
    data: {
      ...guestFields,
      ...(guestFields.email === "" ? { email: null } : {}),
    },
  });

  if (rsvpStatus) {
    const latestRsvp = await prisma.rSVP.findFirst({
      where: { guestId: existing.id },
      orderBy: { submittedAt: "desc" },
    });

    if (latestRsvp) {
      await prisma.rSVP.update({
        where: { id: latestRsvp.id },
        data: {
          status: rsvpStatus,
          guestName: updated.fullName,
          phone: updated.phone,
        },
      });
    } else {
      await prisma.rSVP.create({
        data: {
          eventId: existing.eventId,
          guestId: existing.id,
          guestName: updated.fullName,
          phone: updated.phone,
          status: rsvpStatus,
          guestCount: updated.maxSeats || 1,
        },
      });
    }
  }

  const fullGuest = await prisma.guest.findUnique({
    where: { id: existing.id },
    include: { rsvps: { take: 1, orderBy: { submittedAt: "desc" } } },
  });

  res.json({ success: true, data: fullGuest });
});

export const deleteGuest = asyncHandler(async (req, res) => {
  const existing = await prisma.guest.findUnique({ where: { id: req.params.id } });
  if (!existing) {
    throw new ApiError(404, "Guest not found");
  }

  await assertEventAccess(existing.eventId, req.user);

  await prisma.guest.delete({ where: { id: existing.id } });
  res.json({ success: true, message: "Guest deleted successfully" });
});

export const exportGuestsCsv = asyncHandler(async (req, res) => {
  await assertEventAccess(req.params.eventId, req.user);

  const guests = await prisma.guest.findMany({
    where: { eventId: req.params.eventId },
    include: { rsvps: { take: 1, orderBy: { submittedAt: "desc" } } },
    orderBy: { fullName: "asc" },
  });

  const escapeCsv = (val) => `"${String(val ?? "").replace(/"/g, '""')}"`;
  const headers = ["Full Name", "Phone", "Email", "Group", "Side", "Max Seats", "RSVP Status", "Notes"];
  const rows = guests.map((g) => [
    escapeCsv(g.fullName),
    escapeCsv(g.phone),
    escapeCsv(g.email),
    escapeCsv(g.groupName),
    escapeCsv(g.side),
    escapeCsv(g.maxSeats),
    escapeCsv(g.rsvps[0]?.status || "PENDING"),
    escapeCsv(g.notes),
  ]);

  const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
  res.setHeader("Content-Type", "text/csv; charset=utf-8");
  res.setHeader("Content-Disposition", `attachment; filename="guests-${req.params.eventId}.csv"`);
  res.send(csv);
});
