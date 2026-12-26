import prisma from "../config/prisma.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { logActivity } from "../utils/activityLog.js";
import { assertEventAccess } from "../utils/ownership.js";

export const listEventTypes = asyncHandler(async (req, res) => {
  const eventTypes = await prisma.eventType.findMany({
    where: { isActive: true },
    include: {
      recommendedTemplates: {
        where: { isActive: true, isPublished: true },
        select: {
          id: true,
          slug: true,
          name: true,
          category: true,
          previewColor: true,
          accentColor: true,
          fontFamily: true,
          coverImageUrl: true,
        },
      },
    },
    orderBy: { sortOrder: "asc" },
  });

  res.json({ success: true, data: eventTypes });
});

export const listEvents = asyncHandler(async (req, res) => {
  const where = req.user.role === "ADMIN" ? {} : { userId: req.user.id };

  const events = await prisma.event.findMany({
    where,
    include: {
      eventType: true,
      invitation: {
        select: {
          id: true,
          slug: true,
          isPublished: true,
          publishedAt: true,
          viewCount: true,
          templateId: true,
          customDataJson: true,
          template: {
            select: {
              id: true,
              slug: true,
              name: true,
              coverImageUrl: true,
              previewColor: true,
              accentColor: true,
            },
          },
        },
      },
      media: {
        where: { purpose: "COVER" },
        select: { id: true, url: true, purpose: true },
        orderBy: { createdAt: "desc" },
        take: 1,
      },
      _count: {
        select: {
          guests: true,
          rsvps: true,
          gifts: true,
          expenses: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  res.json({ success: true, data: events });
});

export const getEventById = asyncHandler(async (req, res) => {
  await assertEventAccess(req.params.id, req.user);

  const event = await prisma.event.findUnique({
    where: { id: req.params.id },
    include: {
      eventType: true,
      invitation: { include: { template: true } },
      _count: {
        select: {
          guests: true,
          rsvps: true,
          gifts: true,
          expenses: true,
          media: true,
        },
      },
    },
  });

  res.json({ success: true, data: event });
});

export const createEvent = asyncHandler(async (req, res) => {
  const eventType = await prisma.eventType.findUnique({
    where: { id: req.body.eventTypeId },
  });
  if (!eventType || !eventType.isActive) {
    throw new ApiError(400, "Selected event type is not available");
  }

  const parsedDate = new Date(req.body.eventDate);
  if (Number.isNaN(parsedDate.getTime())) {
    throw new ApiError(400, "Invalid event date");
  }

  const event = await prisma.event.create({
    data: {
      userId: req.user.id,
      eventTypeId: req.body.eventTypeId,
      title: req.body.title,
      titleKm: req.body.titleKm || null,
      hostNames: req.body.hostNames || null,
      eventDate: parsedDate,
      startTime: req.body.startTime || null,
      endTime: req.body.endTime || null,
      venueName: req.body.venueName || null,
      venueAddress: req.body.venueAddress || null,
      mapUrl: req.body.mapUrl || null,
      description: req.body.description || null,
      descriptionKm: req.body.descriptionKm || null,
      status: "DRAFT",
    },
    include: { eventType: true },
  });

  await logActivity({
    userId: req.user.id,
    action: "EVENT_CREATED",
    entityType: "Event",
    entityId: event.id,
    ipAddress: req.ip,
  });

  res.status(201).json({ success: true, data: event });
});

export const updateEvent = asyncHandler(async (req, res) => {
  await assertEventAccess(req.params.id, req.user);

  const data = { ...req.body };
  if (data.eventDate) {
    const parsedDate = new Date(data.eventDate);
    if (Number.isNaN(parsedDate.getTime())) {
      throw new ApiError(400, "Invalid event date");
    }
    data.eventDate = parsedDate;
  }

  const updated = await prisma.event.update({
    where: { id: req.params.id },
    data,
    include: { eventType: true, invitation: true },
  });

  res.json({ success: true, data: updated });
});

export const deleteEvent = asyncHandler(async (req, res) => {
  await assertEventAccess(req.params.id, req.user);

  await prisma.event.delete({ where: { id: req.params.id } });

  await logActivity({
    userId: req.user.id,
    action: "EVENT_DELETED",
    entityType: "Event",
    entityId: req.params.id,
    ipAddress: req.ip,
  });

  res.json({ success: true, message: "Event deleted successfully" });
});
