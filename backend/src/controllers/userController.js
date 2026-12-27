import prisma from "../config/prisma.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";

export const getProfile = asyncHandler(async (req, res) => {
  res.json({ success: true, data: req.user });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const { fullName, username, phone } = req.body;
  const normalizedUsername =
    username !== undefined
      ? username
        ? String(username).trim().toLowerCase()
        : null
      : undefined;

  if (normalizedUsername) {
    const existing = await prisma.user.findFirst({
      where: {
        username: { equals: normalizedUsername, mode: "insensitive" },
        NOT: { id: req.user.id },
      },
    });
    if (existing) {
      throw new ApiError(409, "This username is already taken");
    }
  }

  const updated = await prisma.user.update({
    where: { id: req.user.id },
    data: {
      ...(fullName !== undefined ? { fullName } : {}),
      ...(normalizedUsername !== undefined ? { username: normalizedUsername } : {}),
      ...(phone !== undefined ? { phone } : {}),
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
      updatedAt: true,
    },
  });

  res.json({ success: true, data: updated });
});

export const getMyActivity = asyncHandler(async (req, res) => {
  const [logs, recentRsvps] = await Promise.all([
    prisma.activityLog.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: "desc" },
      take: 15,
    }),
    prisma.rSVP.findMany({
      where: { event: { userId: req.user.id } },
      include: { event: { select: { id: true, title: true } } },
      orderBy: { submittedAt: "desc" },
      take: 10,
    }),
  ]);

  const feed = [
    ...recentRsvps.map((r) => ({
      id: `rsvp-${r.id}`,
      type: "RSVP",
      title: `${r.guestName} (${r.status})`,
      subtitle: r.event?.title || "Event RSVP",
      createdAt: r.submittedAt,
    })),
    ...logs.map((l) => ({
      id: `log-${l.id}`,
      type: l.action,
      title: l.action.replace(/_/g, " "),
      subtitle: l.entityType || "Account",
      createdAt: l.createdAt,
    })),
  ]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 15);

  res.json({ success: true, data: feed });
});
