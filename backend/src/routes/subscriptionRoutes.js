import { Router } from "express";
import { createSubscription, listMySubscriptions } from "../controllers/subscriptionController.js";
import { authenticate } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { createSubscriptionSchema } from "../validators/financeValidator.js";

const router = Router();

router.use(authenticate);
router.get("/", listMySubscriptions);
router.post("/", validate(createSubscriptionSchema), createSubscription);

export default router;
