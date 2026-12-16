import { Router } from "express";
import { createPayment, listMyPayments } from "../controllers/paymentController.js";
import { authenticate } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { createPaymentSchema } from "../validators/financeValidator.js";

const router = Router();

router.use(authenticate);
router.get("/", listMyPayments);
router.post("/", validate(createPaymentSchema), createPayment);

export default router;
