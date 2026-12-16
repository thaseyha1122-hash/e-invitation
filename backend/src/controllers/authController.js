import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import env from "../config/env.js";
import prisma from "../config/prisma.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { logActivity } from "../utils/activityLog.js";

function signToken(user) {
  return jwt.sign({ sub: user.id, role: user.role }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });
}

function sanitizeUser(user) {
  return {
    id: user.id,
    email: user.email,
    fullName: user.fullName,
    phone: user.phone,
    role: user.role,
    isActive: user.isActive,
    createdAt: user.createdAt,
  };
}

export const register = asyncHandler(async (req, res) => {
  const { email, password, fullName, phone } = req.body;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    throw new ApiError(409, "An account with this email already exists");
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await prisma.user.create({
    data: {
      email,
      passwordHash,
      fullName,
      phone: phone || null,
      role: "CUSTOMER",
    },
  });

  await logActivity({
    userId: user.id,
    action: "USER_REGISTERED",
    entityType: "User",
    entityId: user.id,
    ipAddress: req.ip,
  });

  const token = signToken(user);
  res.status(201).json({
    success: true,
    data: {
      token,
      user: sanitizeUser(user),
    },
  });
});

export const login = asyncHandler(async (req, res) => {
  const rawIdentifier = (req.body.identifier || req.body.email || "").trim();
  const { password } = req.body;

  const candidates = await prisma.user.findMany({
    where: {
      OR: [
        { email: { equals: rawIdentifier, mode: "insensitive" } },
        { phone: rawIdentifier },
        { fullName: { equals: rawIdentifier, mode: "insensitive" } },
      ],
    },
    take: 5,
  });

  let user = null;
  for (const candidate of candidates) {
    if (!candidate.isActive) continue;
    const isMatch = await bcrypt.compare(password, candidate.passwordHash);
    if (isMatch) {
      user = candidate;
      break;
    }
  }

  if (!user) {
    throw new ApiError(401, "Invalid email, phone, username, or password");
  }

  await logActivity({
    userId: user.id,
    action: "USER_LOGIN",
    entityType: "User",
    entityId: user.id,
    ipAddress: req.ip,
  });

  const token = signToken(user);
  res.json({
    success: true,
    data: {
      token,
      user: sanitizeUser(user),
    },
  });
});

export const getMe = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    data: { user: req.user },
  });
});

export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  const user = await prisma.user.findUnique({ where: { id: req.user.id } });
  const isMatch = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!isMatch) {
    throw new ApiError(400, "Current password is incorrect");
  }

  const passwordHash = await bcrypt.hash(newPassword, 12);
  await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash },
  });

  await logActivity({
    userId: user.id,
    action: "PASSWORD_CHANGED",
    entityType: "User",
    entityId: user.id,
    ipAddress: req.ip,
  });

  res.json({
    success: true,
    message: "Password updated successfully",
  });
});
