import { Router } from "express";
import {
  createCustomerHybridOrder,
  getPublicCustomPackage,
  listMyHybridOrders,
  listPublicIndividualProducts,
  submitPublicQuoteRequest,
} from "../controllers/hybridPricingController.js";
import { listPublicPricingPackages } from "../controllers/pricingController.js";
import { authenticate } from "../middleware/auth.js";

const router = Router();

router.get("/packages", listPublicPricingPackages);
router.get("/upgrades", listPublicIndividualProducts);
router.get("/custom-package", getPublicCustomPackage);
router.post("/quotes", submitPublicQuoteRequest);
router.get("/my-orders", authenticate, listMyHybridOrders);
router.post("/orders", authenticate, createCustomerHybridOrder);

export default router;
