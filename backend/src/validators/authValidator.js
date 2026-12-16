import { z } from "zod";

export const registerSchema = z.object({
  email: z.string().email("Valid email is required").toLowerCase().trim(),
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
  phone: z.string().max(30).trim().optional().nullable(),
});
