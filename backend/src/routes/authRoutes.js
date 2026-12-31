import { Router } from "express";
import {
  changePassword,
  getMe,
  googleAuth,
  login,
  register,
  resendOtp,
  telegramAuth,
  telegramOidcCallback,
  telegramOidcConfig,
  telegramOidcSession,
  telegramOidcStart,
  verifyOtp,
} from "../controllers/authController.js";
import { authenticate } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import {
  changePasswordSchema,
  googleAuthSchema,
  loginSchema,
  registerSchema,
  resendOtpSchema,
  telegramAuthSchema,
  verifyOtpSchema,
} from "../validators/authValidator.js";

const router = Router();

router.post("/register", validate(registerSchema), register);
router.post("/verify-otp", validate(verifyOtpSchema), verifyOtp);
router.post("/resend-otp", validate(resendOtpSchema), resendOtp);
router.post("/google", validate(googleAuthSchema), googleAuth);
router.post("/telegram", validate(telegramAuthSchema), telegramAuth);
router.get("/telegram/config", telegramOidcConfig);
router.get("/telegram/start", telegramOidcStart);
router.get("/telegram/callback", telegramOidcCallback);
router.get("/telegram/session", telegramOidcSession);
router.post("/login", validate(loginSchema), login);
router.get("/me", authenticate, getMe);
router.post("/change-password", authenticate, validate(changePasswordSchema), changePassword);

export default router;
