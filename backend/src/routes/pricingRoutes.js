import { Router } from "express";
import { listPublicPricingPackages } from "../controllers/pricingController.js";

const router = Router();

router.get("/packages", listPublicPricingPackages);

export default router;
