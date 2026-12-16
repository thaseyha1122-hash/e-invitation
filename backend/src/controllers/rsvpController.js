import prisma from "../config/prisma.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { assertEventAccess } from "../utils/ownership.js";

export const submitPublicRsvp = asyncHandler(async (req, res) => {
  const { slug } = req.params;
  const { guestName, phone, status, guestCount, message, inviteCode } = req.body;

  const invitation = await prisma.invitation.findUnique({
    where: { slug },
    include: { event: true },
  });

  if (!invitation || !invitation.isPublished) {
    throw new ApiError(404, "Published invitation not found");
  }

  if (!invitation.showRsvp) {
    throw new ApiError(400, "RSVP is closed for this invitation");
  }

  let matchedGuest = null;
  if (inviteCode) {
    matchedGuest = await prisma.guest.findFirst({
      where: { eventId: invitation.eventId, inviteCode },
    });
    if (matchedGuest && status === "ATTENDING" && guestCount > matchedGuest.maxSeats) {
      throw new ApiError(
        400,
        `This invitation allows up to ${matchedGuest.maxSeats} ${
          matchedGuest.maxSeats === 1 ? "seat" : "seats"
        }`
      );
    }
  }

  const rsvp = await prisma.rSVP.create({
    data: {
      eventId: invitation.eventId,
      guestId: matchedGuest?.id || null,
      guestName,
      phone: phone || null,
      status,
      guestCount: status === "DECLINED" ? 1 : guestCount,
      message: message || null,
    },
  });

  res.status(201).json({
    success: true,
    message: "Thank you! Your RSVP has been recorded.",
    data: rsvp,
  });
});

export const listRsvpsByEvent = asyncHandler(async (req, res) => {
  await assertEventAccess(req.params.eventId, req.user);

  const rsvps = await prisma.rSVP.findMany({
    where: { eventId: req.params.eventId },
    include: {
      guest: {
        select: { id: true, fullName: true, side: true, groupName: true },
      },
    },
    orderBy: { submittedAt: "desc" },
  });

  const stats = rsvps.reduce(
    (acc, item) => {
      acc.totalResponses += 1;
      if (item.status === "ATTENDING") {
        acc.attendingCount += 1;
        acc.totalAttendingGuests += item.guestCount;
      } else if (item.status === "DECLINED") {
        acc.declinedCount += 1;
      } else {
        acc.pendingCount += 1;
      }
      return acc;
    },
    {
      totalResponses: 0,
      attendingCount: 0,
      declinedCount: 0,
      pendingCount: 0,
      totalAttendingGuests: 0,
    }
  );

  res.json({ success: true, data: { rsvps, stats } });
});

export const updateRsvp = asyncHandler(async (req, res) => {
  const existing = await prisma.rSVP.findUnique({ where: { id: req.params.id } });
  if (!existing) {
    throw new ApiError(404, "RSVP not found");
  }

  await assertEventAccess(existing.eventId, req.user);

  const updated = await prisma.rSVP.update({
    where: { id: existing.id },
    data: req.body,
  });

  res.json({ success: true, data: updated });
});

export const deleteRsvp = asyncHandler(async (req, res) => {
  const existing = await prisma.rSVP.findUnique({ where: { id: req.params.id } });
  if (!existing) {
    throw new ApiError(404, "RSVP not found");
  }

  await assertEventAccess(existing.eventId, req.user);

  await prisma.rSVP.delete({ where: { id: existing.id } });
  res.json({ success: true, message: "RSVP deleted successfully" });
});
