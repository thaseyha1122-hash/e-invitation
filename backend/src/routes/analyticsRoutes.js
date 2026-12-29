import { Router } from "express";
import rateLimit from "express-rate-limit";
import {
  getPublicAnalyticsConfig,
  trackHeartbeat,
  trackPageView,
} from "../controllers/analyticsController.js";

const router = Router();

const trackLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 120,
  standardHeaders: true,
  legacyHeaders: false,
});

router.get("/config", getPublicAnalyticsConfig);
router.post("/track", trackLimiter, trackPageView);
router.post("/heartbeat", trackLimiter, trackHeartbeat);

export default router;
