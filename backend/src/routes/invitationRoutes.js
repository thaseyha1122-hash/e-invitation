import { Router } from "express";
import {
  getInvitationByEvent,
  getPublicInvitation,
  getPublicInvitationByToken,
  publishInvitation,
  unpublishInvitation,
  updateInvitation,
  upsertInvitation,
} from "../controllers/invitationController.js";
import { authenticate } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { updateInvitationSchema, upsertInvitationSchema } from "../validators/invitationValidator.js";

const router = Router();

router.get("/public/token/:token", getPublicInvitationByToken);
router.get("/public/:slug", getPublicInvitation);

router.use(authenticate);
router.get("/event/:eventId", getInvitationByEvent);
router.post("/", validate(upsertInvitationSchema), upsertInvitation);
router.patch("/:id", validate(updateInvitationSchema), updateInvitation);
router.post("/:id/publish", publishInvitation);
router.post("/:id/unpublish", unpublishInvitation);

export default router;
