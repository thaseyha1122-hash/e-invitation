import prisma from "../config/prisma.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { assertEventAccess } from "../utils/ownership.js";

export const listExpensesByEvent = asyncHandler(async (req, res) => {
  await assertEventAccess(req.params.eventId, req.user);

  const expenses = await prisma.expense.findMany({
    where: { eventId: req.params.eventId },
    orderBy: { createdAt: "desc" },
  });

  const summary = expenses.reduce(
    (acc, item) => {
      if (item.currency === "USD") {
        acc.totalBudgetUsd += Number(item.amount);
        acc.totalPaidUsd += Number(item.paidAmount);
      } else {
        acc.totalBudgetKhr += Number(item.amount);
        acc.totalPaidKhr += Number(item.paidAmount);
      }
      return acc;
    },
    { totalBudgetUsd: 0, totalPaidUsd: 0, totalBudgetKhr: 0, totalPaidKhr: 0 }
  );

  res.json({ success: true, data: { expenses, summary } });
});

export const createExpense = asyncHandler(async (req, res) => {
  await assertEventAccess(req.body.eventId, req.user);

  const expense = await prisma.expense.create({
    data: {
      eventId: req.body.eventId,
      title: req.body.title,
      category: req.body.category,
      amount: req.body.amount,
      currency: req.body.currency || "USD",
      paidAmount: req.body.paidAmount ?? 0,
      status: req.body.status || "PLANNED",
      dueDate: req.body.dueDate ? new Date(req.body.dueDate) : null,
      notes: req.body.notes || null,
    },
  });

  res.status(201).json({ success: true, data: expense });
});

export const updateExpense = asyncHandler(async (req, res) => {
  const existing = await prisma.expense.findUnique({ where: { id: req.params.id } });
  if (!existing) throw new ApiError(404, "Expense not found");

  await assertEventAccess(existing.eventId, req.user);

  const data = { ...req.body };
  if (data.eventId && data.eventId !== existing.eventId) {
    await assertEventAccess(data.eventId, req.user);
  }
  if (data.dueDate) data.dueDate = new Date(data.dueDate);

  const updated = await prisma.expense.update({
    where: { id: existing.id },
    data,
  });

  res.json({ success: true, data: updated });
});

export const deleteExpense = asyncHandler(async (req, res) => {
  const existing = await prisma.expense.findUnique({ where: { id: req.params.id } });
  if (!existing) throw new ApiError(404, "Expense not found");

  await assertEventAccess(existing.eventId, req.user);

  await prisma.expense.delete({ where: { id: existing.id } });
  res.json({ success: true, message: "Expense deleted" });
});
