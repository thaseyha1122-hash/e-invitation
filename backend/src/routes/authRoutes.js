import { Router } from "express";
import { changePassword, getMe, login, register } from "../controllers/authController.js";
import { authenticate } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { changePasswordSchema, loginSchema, registerSchema } from "../validators/authValidator.js";

const router = Router();

router.post("/register", validate(registerSchema), register);
router.post("/login", validate(loginSchema), login);
router.get("/me", authenticate, getMe);
router.post("/change-password", authenticate, validate(changePasswordSchema), changePassword);

export default router;
