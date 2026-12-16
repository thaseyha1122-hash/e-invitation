import { z } from "zod";

export const upsertInvitationSchema = z.object({
  eventId: z.string().uuid("Valid eventId is required"),
  templateId: z.string().uuid("Valid templateId is required"),
  slug: z
    .string()
    .min(3, "Slug must be at least 3 characters")
    .max(80)
    .regex(/^[a-z0-9-]+$/, "Slug may only contain lowercase letters, numbers, and hyphens")
    .optional(),
  language: z.enum(["EN", "KM", "BILINGUAL"]).optional(),
  customDataJson: z.record(z.any()).optional().nullable(),
  themeOverridesJson: z.record(z.any()).optional().nullable(),
  musicUrl: z.string().url("Invalid music URL").optional().or(z.literal("")).nullable(),
  showCountdown: z.boolean().optional(),
  showGallery: z.boolean().optional(),
  showRsvp: z.boolean().optional(),
});

export const updateInvitationSchema = upsertInvitationSchema.omit({ eventId: true }).partial();
