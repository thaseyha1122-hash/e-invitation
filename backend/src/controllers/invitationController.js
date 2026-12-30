import crypto from "node:crypto";
import prisma from "../config/prisma.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { logActivity } from "../utils/activityLog.js";
import {
  canUserAccessTemplate,
  getCustomerAllowedTemplateSet,
} from "../utils/templateAccess.js";
import { assertEventAccess, slugify } from "../utils/ownership.js";

function buildTemplateSnapshot(template) {
  return {
    id: template.id,
    slug: template.slug,
    name: template.name,
    category: template.category,
    version: template.version || 1,
    previewColor: template.previewColor,
    accentColor: template.accentColor,
    fontFamily: template.fontFamily,
    coverImageUrl: template.coverImageUrl || null,
    defaultConfigJson: template.defaultConfigJson || null,
    capturedAt: new Date().toISOString(),
  };
}

function attachUpdateStatus(invitation) {
  if (!invitation) return invitation;
  const masterVersion = invitation.template?.version || 1;
  const lockedVersion = invitation.templateVersion || 1;
  return {
    ...invitation,
    hasTemplateUpdate: masterVersion > lockedVersion,
  };
}

async function buildUniqueSlug(baseText) {
  const base = slugify(baseText) || "evora-event";
  const candidate = `${base}-${crypto.randomBytes(2).toString("hex")}`;
  const existing = await prisma.invitation.findUnique({ where: { slug: candidate } });
  return existing ? `${base}-${Date.now().toString(36)}` : candidate;
}

export const getPublicInvitation = asyncHandler(async (req, res) => {
  const { slug } = req.params;

  const invitation = await prisma.invitation.findUnique({
    where: { slug },
    include: {
      template: {
        select: {
          id: true,
          slug: true,
          name: true,
          category: true,
          version: true,
          previewColor: true,
          accentColor: true,
          fontFamily: true,
          defaultConfigJson: true,
        },
      },
      event: {
        select: {
          id: true,
          title: true,
          titleKm: true,
          hostNames: true,
          eventDate: true,
          startTime: true,
          endTime: true,
          venueName: true,
          venueAddress: true,
          mapUrl: true,
          description: true,
          descriptionKm: true,
          eventType: {
            select: {
              slug: true,
              nameEn: true,
              nameKm: true,
            },
          },
          media: {
            where: { purpose: { in: ["COVER", "GALLERY", "MUSIC"] } },
            select: {
              id: true,
              purpose: true,
              url: true,
              fileName: true,
            },
          },
        },
      },
    },
  });

  if (!invitation || !invitation.isPublished) {
    throw new ApiError(404, "Invitation not found or not published yet");
  }

  prisma.invitation
    .update({
      where: { id: invitation.id },
      data: { viewCount: { increment: 1 } },
    })
    .catch(() => {});

  res.set("Cache-Control", "public, max-age=15, stale-while-revalidate=60");
  res.json({ success: true, data: invitation });
});

export const getPublicInvitationByToken = asyncHandler(async (req, res) => {
  const guest = await prisma.guest.findUnique({
    where: { inviteCode: req.params.token },
  });

  if (!guest) {
    throw new ApiError(404, "Personalized invitation not found");
  }

  const invitation = await prisma.invitation.findUnique({
    where: { eventId: guest.eventId },
    include: {
      template: true,
      event: {
        include: {
          eventType: true,
          media: { orderBy: { createdAt: "asc" } },
        },
      },
    },
  });

  if (!invitation || !invitation.isPublished) {
    throw new ApiError(404, "This invitation is not published yet");
  }

  prisma.invitation
    .update({
      where: { id: invitation.id },
      data: { viewCount: { increment: 1 } },
    })
    .catch(() => {});

  const checkInLog = await prisma.activityLog.findFirst({
    where: { entityType: "Guest", entityId: guest.id, action: "GUEST_CHECKIN" },
  });

  res.json({
    success: true,
    data: {
      invitation,
      guest: {
        id: guest.id,
        fullName: guest.fullName,
        maxSeats: guest.maxSeats,
        inviteCode: guest.inviteCode,
        notes: guest.notes,
        checkedInAt: checkInLog?.createdAt || null,
      },
    },
  });
});

export const getInvitationByEvent = asyncHandler(async (req, res) => {
  await assertEventAccess(req.params.eventId, req.user);

  const invitation = await prisma.invitation.findUnique({
    where: { eventId: req.params.eventId },
    include: {
      template: true,
      event: { include: { eventType: true } },
    },
  });

  res.json({ success: true, data: attachUpdateStatus(invitation) });
});

export const upsertInvitation = asyncHandler(async (req, res) => {
  const event = await assertEventAccess(req.body.eventId, req.user);

  const template = await prisma.template.findUnique({
    where: { id: req.body.templateId },
  });
  if (!template || !template.isActive) {
    throw new ApiError(400, "Selected template is not available");
  }

  const existing = await prisma.invitation.findUnique({
    where: { eventId: event.id },
  });

  const switchingTemplate = !existing || existing.templateId !== template.id;
  if (switchingTemplate && req.user.role !== "ADMIN") {
    const { allowedSet } = await getCustomerAllowedTemplateSet(req.user.id);
    if (!canUserAccessTemplate(req.user, template, allowedSet)) {
      throw new ApiError(
        403,
        "This template requires a package upgrade or individual purchase. Please upgrade to unlock it."
      );
    }
  }

  const slug = req.body.slug || existing?.slug || (await buildUniqueSlug(event.title));
  const snapshotData = switchingTemplate
    ? {
        templateVersion: template.version || 1,
        templateSnapshotJson: buildTemplateSnapshot(template),
      }
    : {};

  const invitation = await prisma.invitation.upsert({
    where: { eventId: event.id },
    update: {
      templateId: req.body.templateId,
      ...snapshotData,
      ...(req.body.slug ? { slug: req.body.slug } : {}),
      ...(req.body.language ? { language: req.body.language } : {}),
      ...(req.body.customDataJson !== undefined ? { customDataJson: req.body.customDataJson } : {}),
      ...(req.body.themeOverridesJson !== undefined ? { themeOverridesJson: req.body.themeOverridesJson } : {}),
      ...(req.body.musicUrl !== undefined ? { musicUrl: req.body.musicUrl || null } : {}),
      ...(req.body.showCountdown !== undefined ? { showCountdown: req.body.showCountdown } : {}),
      ...(req.body.showGallery !== undefined ? { showGallery: req.body.showGallery } : {}),
      ...(req.body.showRsvp !== undefined ? { showRsvp: req.body.showRsvp } : {}),
    },
    create: {
      eventId: event.id,
      templateId: req.body.templateId,
      templateVersion: template.version || 1,
      templateSnapshotJson: buildTemplateSnapshot(template),
      slug,
      language: req.body.language || "BILINGUAL",
      customDataJson: req.body.customDataJson || {},
      themeOverridesJson: req.body.themeOverridesJson || {},
      musicUrl: req.body.musicUrl || null,
      showCountdown: req.body.showCountdown ?? true,
      showGallery: req.body.showGallery ?? true,
      showRsvp: req.body.showRsvp ?? true,
    },
    include: { template: true },
  });

  res.status(existing ? 200 : 201).json({ success: true, data: attachUpdateStatus(invitation) });
});

export const updateInvitation = asyncHandler(async (req, res) => {
  const existing = await prisma.invitation.findUnique({
    where: { id: req.params.id },
  });
  if (!existing) {
    throw new ApiError(404, "Invitation not found");
  }

  await assertEventAccess(existing.eventId, req.user);

  // Whitelist editable invitation fields so customers cannot alter ownership or template snapshot state
  const {
    slug,
    language,
    customDataJson,
    themeOverridesJson,
    musicUrl,
    showCountdown,
    showGallery,
    showRsvp,
  } = req.body;

  const updated = await prisma.invitation.update({
    where: { id: existing.id },
    data: {
      ...(slug !== undefined ? { slug } : {}),
      ...(language !== undefined ? { language } : {}),
      ...(customDataJson !== undefined ? { customDataJson } : {}),
      ...(themeOverridesJson !== undefined ? { themeOverridesJson } : {}),
      ...(musicUrl !== undefined ? { musicUrl: musicUrl || null } : {}),
      ...(showCountdown !== undefined ? { showCountdown: Boolean(showCountdown) } : {}),
      ...(showGallery !== undefined ? { showGallery: Boolean(showGallery) } : {}),
      ...(showRsvp !== undefined ? { showRsvp: Boolean(showRsvp) } : {}),
    },
    include: { template: true },
  });

  res.json({ success: true, data: attachUpdateStatus(updated) });
});

export const publishInvitation = asyncHandler(async (req, res) => {
  const existing = await prisma.invitation.findUnique({
    where: { id: req.params.id },
    include: { event: true },
  });
  if (!existing) {
    throw new ApiError(404, "Invitation not found");
  }

  await assertEventAccess(existing.eventId, req.user);

  if (!existing.event.title || !existing.event.eventDate) {
    throw new ApiError(400, "Event title and date are required before publishing");
  }

  const [invitation] = await prisma.$transaction([
    prisma.invitation.update({
      where: { id: existing.id },
      data: { isPublished: true, publishedAt: new Date() },
      include: { template: true },
    }),
    prisma.event.update({
      where: { id: existing.eventId },
      data: { status: "PUBLISHED" },
    }),
  ]);

  await logActivity({
    userId: req.user.id,
    action: "INVITATION_PUBLISHED",
    entityType: "Invitation",
    entityId: invitation.id,
    ipAddress: req.ip,
  });

  res.json({ success: true, data: invitation });
});

export const unpublishInvitation = asyncHandler(async (req, res) => {
  const existing = await prisma.invitation.findUnique({
    where: { id: req.params.id },
  });
  if (!existing) {
    throw new ApiError(404, "Invitation not found");
  }

  await assertEventAccess(existing.eventId, req.user);

  const [invitation] = await prisma.$transaction([
    prisma.invitation.update({
      where: { id: existing.id },
      data: { isPublished: false },
      include: { template: true },
    }),
    prisma.event.update({
      where: { id: existing.eventId },
      data: { status: "DRAFT" },
    }),
  ]);

  res.json({ success: true, data: invitation });
});
