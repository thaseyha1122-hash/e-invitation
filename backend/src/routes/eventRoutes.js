import { Router } from "express";
import {
  createEvent,
  deleteEvent,
  getEventById,
  listEventTypes,
  listEvents,
  updateEvent,
} from "../controllers/eventController.js";
import { authenticate } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { createEventSchema, updateEventSchema } from "../validators/eventValidator.js";

const router = Router();

router.get("/types", listEventTypes);

router.use(authenticate);
router.get("/", listEvents);
router.post("/", validate(createEventSchema), createEvent);
router.get("/:id", getEventById);
router.patch("/:id", validate(updateEventSchema), updateEvent);
router.delete("/:id", deleteEvent);

export default router;
