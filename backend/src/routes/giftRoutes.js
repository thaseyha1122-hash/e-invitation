import { Router } from "express";
import { createGift, deleteGift, listGiftsByEvent, updateGift } from "../controllers/giftController.js";
import { authenticate } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { createGiftSchema, updateGiftSchema } from "../validators/financeValidator.js";

const router = Router();

router.use(authenticate);
router.get("/event/:eventId", listGiftsByEvent);
router.post("/", validate(createGiftSchema), createGift);
router.patch("/:id", validate(updateGiftSchema), updateGift);
router.delete("/:id", deleteGift);

export default router;
