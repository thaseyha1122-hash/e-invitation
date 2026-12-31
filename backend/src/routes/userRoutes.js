import { Router } from "express";
import multer from "multer";
import { getMyActivity, getProfile, updateProfile, uploadAvatar } from "../controllers/userController.js";
import { authenticate } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { updateProfileSchema } from "../validators/authValidator.js";

const router = Router();
const avatarUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
});

router.use(authenticate);
router.get("/me", getProfile);
router.get("/me/activity", getMyActivity);
router.patch("/me", validate(updateProfileSchema), updateProfile);
router.post("/me/avatar", avatarUpload.single("file"), uploadAvatar);

export default router;
