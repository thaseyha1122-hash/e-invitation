import prisma from "../config/prisma.js";
import asyncHandler from "../utils/asyncHandler.js";

const PLAN_PRICES = {
  ESSENTIAL: 12,
  CELEBRATION: 25,
  PREMIUM: 45,
};

export const listMySubscriptions = asyncHandler(async (req, res) => {
  const where = req.user.role === "ADMIN" ? {} : { userId: req.user.id };

  const subscriptions = await prisma.subscription.findMany({
    where,
    orderBy: { createdAt: "desc" },
  });

  res.json({ success: true, data: subscriptions });
});

export const createSubscription = asyncHandler(async (req, res) => {
  const { plan } = req.body;
  const price = PLAN_PRICES[plan];

  const subscription = await prisma.subscription.create({
    data: {
      userId: req.user.id,
      plan,
      status: "PENDING",
      price,
    },
  });

  res.status(201).json({ success: true, data: subscription });
});
