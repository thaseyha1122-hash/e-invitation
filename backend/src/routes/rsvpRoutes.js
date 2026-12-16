import { Router } from "express";
import {
  deleteRsvp,
  listRsvpsByEvent,
  submitPublicRsvp,
  updateRsvp,
} from "../controllers/rsvpController.js";
import { authenticate } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { publicRsvpSchema, updateRsvpSchema } from "../validators/guestRsvpValidator.js";

const router = Router();

router.post("/public/:slug", validate(publicRsvpSchema), submitPublicRsvp);

router.use(authenticate);
router.get("/event/:eventId", listRsvpsByEvent);
router.patch("/:id", validate(updateRsvpSchema), updateRsvp);
router.delete("/:id", deleteRsvp);

export default router;
