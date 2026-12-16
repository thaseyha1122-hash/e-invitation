import { z } from "zod";

export const createEventSchema = z.object({
  eventTypeId: z.string().uuid("Valid event type is required"),
  title: z.string().min(2, "Event title is required").max(160).trim(),
  titleKm: z.string().max(160).trim().optional().nullable(),
  hostNames: z.string().max(160).trim().optional().nullable(),
  eventDate: z.string().min(1, "Event date is required"),
  startTime: z.string().max(20).trim().optional().nullable(),
  endTime: z.string().max(20).trim().optional().nullable(),
  venueName: z.string().max(160).trim().optional().nullable(),
  venueAddress: z.string().max(300).trim().optional().nullable(),
  mapUrl: z.string().url("Invalid map URL").optional().or(z.literal("")).nullable(),
  description: z.string().max(2000).trim().optional().nullable(),
  descriptionKm: z.string().max(2000).trim().optional().nullable(),
});

export const updateEventSchema = createEventSchema.partial().extend({
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).optional(),
});
