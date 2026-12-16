import prisma from "../config/prisma.js";
import ApiError from "./ApiError.js";

export async function assertEventAccess(eventId, user) {
  const event = await prisma.event.findUnique({
    where: { id: eventId },
  });

  if (!event) {
    throw new ApiError(404, "Event not found");
  }

  if (user.role !== "ADMIN" && event.userId !== user.id) {
    throw new ApiError(403, "You do not have permission to access this event");
  }

  return event;
}

export function slugify(text) {
  return String(text || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}
