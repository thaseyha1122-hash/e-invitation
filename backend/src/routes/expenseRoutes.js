import { Router } from "express";
import {
  createExpense,
  deleteExpense,
  listExpensesByEvent,
  updateExpense,
} from "../controllers/expenseController.js";
import { authenticate } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { createExpenseSchema, updateExpenseSchema } from "../validators/financeValidator.js";

const router = Router();

router.use(authenticate);
router.get("/event/:eventId", listExpensesByEvent);
router.post("/", validate(createExpenseSchema), createExpense);
router.patch("/:id", validate(updateExpenseSchema), updateExpense);
router.delete("/:id", deleteExpense);

export default router;
