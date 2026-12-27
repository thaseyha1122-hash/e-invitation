import { z } from "zod";

const usernameField = z
  .string()
  .trim()
  .toLowerCase()
  .transform((val) => (val === "" ? null : val))
  .refine(
    (val) => val === null || /^[a-z0-9._-]{3,30}$/.test(val),
    "Username must be 3–30 characters (letters, numbers, ., _, -)"
  )
  .optional()
  .nullable();

export const registerSchema = z.object({
  email: z.string().email("Valid email is required").toLowerCase().trim(),
  username: usernameField,
  password: z.string().min(6, "Password must be at least 6 characters"),
  fullName: z.string().min(2, "Full name is required").max(120).trim(),
  phone: z.string().max(30).trim().optional().nullable(),
});

export const loginSchema = z
  .object({
    identifier: z.string().min(1, "Email, phone, or username is required").trim().optional(),
    email: z.string().min(1).trim().optional(),
    password: z.string().min(1, "Password is required"),
  })
  .refine((data) => Boolean(data.identifier || data.email), {
    message: "Email, phone, or username is required",
    path: ["identifier"],
  });

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required"),
  newPassword: z.string().min(6, "New password must be at least 6 characters"),
});

export const updateProfileSchema = z.object({
  fullName: z.string().min(2).max(120).trim().optional(),
  username: usernameField,
  phone: z.string().max(30).trim().optional().nullable(),
});

export const verifyOtpSchema = z.object({
  email: z.string().email("Valid email is required").toLowerCase().trim(),
  code: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Please enter the 6-digit verification code"),
});

export const resendOtpSchema = z.object({
  email: z.string().email("Valid email is required").toLowerCase().trim(),
});

export const googleAuthSchema = z.object({
  credential: z.string().min(20, "Google credential token is required"),
});

export const telegramAuthSchema = z.object({
  id: z.union([z.number().int().positive(), z.string().regex(/^\d+$/)]),
  first_name: z.string().min(1, "Telegram first name is required").max(120),
  last_name: z.string().max(120).optional().nullable(),
  username: z.string().max(120).optional().nullable(),
  photo_url: z.string().url().optional().nullable(),
  auth_date: z.union([z.number().int().positive(), z.string().regex(/^\d+$/)]),
  hash: z.string().regex(/^[a-fA-F0-9]{64}$/, "Invalid Telegram authentication hash"),
});
