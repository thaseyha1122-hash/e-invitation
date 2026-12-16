import { Router } from "express";
import {
  checkInGuest,
  createGuest,
  deleteGuest,
  exportGuestsCsv,
  importGuestsCsv,
  listGuestsByEvent,
  markGuestInviteSent,
  updateGuest,
} from "../controllers/guestController.js";
import { authenticate } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { createGuestSchema, updateGuestSchema } from "../validators/guestRsvpValidator.js";

const router = Router();

router.use(authenticate);
router.get("/event/:eventId", listGuestsByEvent);
router.get("/event/:eventId/export", exportGuestsCsv);
router.post("/", validate(createGuestSchema), createGuest);
router.post("/import", importGuestsCsv);
router.post("/check-in-token", checkInGuest);
router.post("/:id/check-in", checkInGuest);
router.patch("/:id/mark-sent", markGuestInviteSent);
router.patch("/:id", validate(updateGuestSchema), updateGuest);
router.delete("/:id", deleteGuest);

export default router;
