import { z } from "zod";

export const createGiftSchema = z.object({
  eventId: z.string().uuid(),
  guestId: z.string().uuid().optional().nullable(),
  giverName: z.string().min(1).max(120).trim(),
  amount: z.coerce.number().min(0).default(0),
  currency: z.enum(["USD", "KHR"]).default("USD"),
  giftType: z.enum(["CASH", "ITEM"]).default("CASH"),
  itemDescription: z.string().max(300).trim().optional().nullable(),
  notes: z.string().max(500).trim().optional().nullable(),
  receivedAt: z.string().optional(),
});

export const updateGiftSchema = createGiftSchema.omit({ eventId: true }).partial();

export const createExpenseSchema = z.object({
  eventId: z.string().uuid(),
  title: z.string().min(1).max(160).trim(),
  category: z.string().min(1).max(80).trim(),
  amount: z.coerce.number().min(0),
  currency: z.enum(["USD", "KHR"]).default("USD"),
  paidAmount: z.coerce.number().min(0).default(0),
  status: z.enum(["PLANNED", "PARTIAL", "PAID"]).default("PLANNED"),
  dueDate: z.string().optional().nullable(),
  notes: z.string().max(500).trim().optional().nullable(),
});

export const updateExpenseSchema = createExpenseSchema.omit({ eventId: true }).partial();

export const createPaymentSchema = z.object({
  eventId: z.string().uuid().optional().nullable(),
  subscriptionId: z.string().uuid().optional().nullable(),
  amount: z.coerce.number().positive(),
  currency: z.enum(["USD", "KHR"]).default("USD"),
  method: z.string().min(2).max(50).trim(),
  referenceCode: z.string().max(100).trim().optional().nullable(),
  notes: z.string().max(500).trim().optional().nullable(),
});

export const createSubscriptionSchema = z.object({
  plan: z.enum(["ESSENTIAL", "CELEBRATION", "PREMIUM"]),
});
