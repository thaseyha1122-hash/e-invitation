import { Router } from "express";
import { getMyActivity, getProfile, updateProfile } from "../controllers/userController.js";
import { authenticate } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { updateProfileSchema } from "../validators/authValidator.js";

const router = Router();

router.use(authenticate);
router.get("/me", getProfile);
router.get("/me/activity", getMyActivity);
router.patch("/me", validate(updateProfileSchema), updateProfile);

export default router;
