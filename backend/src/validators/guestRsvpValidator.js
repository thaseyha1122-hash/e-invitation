import { z } from "zod";

export const createGuestSchema = z.object({
  eventId: z.string().uuid("Valid eventId is required"),
  fullName: z.string().min(1, "Guest name is required").max(120).trim(),
  phone: z.string().max(30).trim().optional().nullable(),
  email: z.string().email("Invalid email").optional().or(z.literal("")).nullable(),
  groupName: z.string().max(80).trim().optional().nullable(),
  side: z.enum(["GROOM", "BRIDE", "FAMILY", "FRIEND", "VIP", "OTHER"]).optional(),
  maxSeats: z.coerce.number().int().min(1).max(50).optional(),
  notes: z.string().max(500).trim().optional().nullable(),
});

export const updateGuestSchema = createGuestSchema
  .omit({ eventId: true })
  .extend({
    rsvpStatus: z.enum(["ATTENDING", "DECLINED", "PENDING"]).optional(),
  })
  .partial();

export const publicRsvpSchema = z.object({
  guestName: z.string().min(1, "Your name is required").max(120).trim(),
  phone: z.string().max(30).trim().optional().nullable(),
  status: z.enum(["ATTENDING", "DECLINED", "PENDING"]).default("ATTENDING"),
  guestCount: z.coerce.number().int().min(1).max(20).default(1),
  message: z.string().max(500).trim().optional().nullable(),
  inviteCode: z.string().max(60).trim().optional().nullable(),
});

export const updateRsvpSchema = z.object({
  status: z.enum(["ATTENDING", "DECLINED", "PENDING"]).optional(),
  guestCount: z.coerce.number().int().min(1).max(20).optional(),
  message: z.string().max(500).trim().optional().nullable(),
});
