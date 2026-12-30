import { Router } from "express";
import rateLimit from "express-rate-limit";
import {
  cancelKhqrPayment,
  createKhqrPayment,
  createKhqrPaymentSchema,
  createPayment,
  getKhqrPaymentStatus,
  getPaymentConfig,
  handleBakongWebhook,
  listMyPayments,
  listMyPurchasedTemplates,
  verifyKhqrPayment,
} from "../controllers/paymentController.js";
import { authenticate } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { createPaymentSchema } from "../validators/financeValidator.js";

const router = Router();

const khqrCreateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: "Too many payment attempts. Please try again shortly." },
});

const khqrVerifyLimiter = rateLimit({
  windowMs: 5 * 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: "Too many verification checks. Please wait a moment." },
});

// Authenticated webhook receiver (fails closed unless BAKONG_WEBHOOK_SECRET matches)
router.post("/webhooks/bakong", handleBakongWebhook);

// Safe non-secret provider status for checkout UI
router.get("/config", getPaymentConfig);

// Customer/Admin authenticated endpoints
router.use(authenticate);
router.get("/", listMyPayments);
router.get("/my-templates", listMyPurchasedTemplates);
router.post("/", validate(createPaymentSchema), createPayment);
router.post("/khqr/create", khqrCreateLimiter, validate(createKhqrPaymentSchema), createKhqrPayment);
router.get("/:id/status", getKhqrPaymentStatus);
router.post("/:id/verify", khqrVerifyLimiter, verifyKhqrPayment);
router.post("/:id/cancel", cancelKhqrPayment);

export default router;
