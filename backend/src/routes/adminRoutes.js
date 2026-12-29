import { Router } from "express";
import {
  assignCustomerTemplates,
  createAdminEventCategory,
  createUser,
  deleteAdminEventCategory,
  deleteCustomer,
  getCustomerDetails,
  getCustomerTemplates,
  getPlatformStats,
  getSettings,
  listActivityLogs,
  listAdminEventCategories,
  listAllEvents,
  listAllPayments,
  listAllUsers,
  listCustomers,
  removeCustomerTemplateAccess,
  resetUserPassword,
  toggleCustomerStatus,
  updateAdminEventCategory,
  updatePaymentStatus,
  updateUser,
  updateUserRole,
  upsertSetting,
} from "../controllers/adminController.js";
import {
  getAdminAnalyticsConfig,
  getVisitorActivity,
  getVisitorAnalytics,
  updateAdminAnalyticsConfig,
} from "../controllers/analyticsController.js";
import {
  convertQuotationToOrder,
  createAdminFeature,
  createAdminProduct,
  deleteAdminFeature,
  deleteAdminProduct,
  listAdminFeatures,
  listAdminHybridOrders,
  listAdminProducts,
  listAdminQuotations,
  updateAdminCustomPackage,
  updateAdminFeature,
  updateAdminProduct,
  updateAdminQuotation,
  updateTemplateIndividualPricing,
  verifyAdminHybridOrder,
} from "../controllers/hybridPricingController.js";
import {
  createAdminPricingPackage,
  deleteAdminPricingPackage,
  duplicateAdminPricingPackage,
  listAdminPricingPackages,
  updateAdminPricingPackage,
  updateAdminPricingPackageStatus,
} from "../controllers/pricingController.js";
import { authenticate, authorize } from "../middleware/auth.js";

const router = Router();

router.use(authenticate, authorize("ADMIN"));
router.get("/stats", getPlatformStats);
router.get("/analytics/visitors", getVisitorAnalytics);
router.get("/analytics/activity", getVisitorActivity);
router.get("/analytics/config", getAdminAnalyticsConfig);
router.put("/analytics/config", updateAdminAnalyticsConfig);
router.get("/users", listAllUsers);
router.post("/users", createUser);
router.patch("/users/:id", updateUser);
router.patch("/users/:id/role", updateUserRole);
router.patch("/users/:id/password", resetUserPassword);
router.get("/customers", listCustomers);
router.get("/customers/:id", getCustomerDetails);
router.get("/customers/:id/templates", getCustomerTemplates);
router.post("/customers/:id/templates", assignCustomerTemplates);
router.delete("/customers/:id/templates/:templateId", removeCustomerTemplateAccess);
router.patch("/customers/:id/status", toggleCustomerStatus);
router.delete("/customers/:id", deleteCustomer);
router.get("/events", listAllEvents);
router.get("/payments", listAllPayments);
router.patch("/payments/:id/status", updatePaymentStatus);
router.get("/pricing/packages", listAdminPricingPackages);
router.post("/pricing/packages", createAdminPricingPackage);
router.patch("/pricing/packages/:id", updateAdminPricingPackage);
router.post("/pricing/packages/:id/duplicate", duplicateAdminPricingPackage);
router.patch("/pricing/packages/:id/status", updateAdminPricingPackageStatus);
router.delete("/pricing/packages/:id", deleteAdminPricingPackage);
router.get("/pricing/features", listAdminFeatures);
router.post("/pricing/features", createAdminFeature);
router.patch("/pricing/features/:id", updateAdminFeature);
router.delete("/pricing/features/:id", deleteAdminFeature);
router.get("/pricing/products", listAdminProducts);
router.post("/pricing/products", createAdminProduct);
router.patch("/pricing/products/:id", updateAdminProduct);
router.delete("/pricing/products/:id", deleteAdminProduct);
router.get("/pricing/orders", listAdminHybridOrders);
router.patch("/pricing/orders/:id/verify", verifyAdminHybridOrder);
router.patch("/pricing/templates/:id", updateTemplateIndividualPricing);
router.put("/pricing/custom-package", updateAdminCustomPackage);
router.get("/pricing/quotes", listAdminQuotations);
router.patch("/pricing/quotes/:id", updateAdminQuotation);
router.post("/pricing/quotes/:id/convert-order", convertQuotationToOrder);
router.get("/settings", getSettings);
router.put("/settings", upsertSetting);
router.get("/activity-logs", listActivityLogs);
router.get("/event-types", listAdminEventCategories);
router.post("/event-types", createAdminEventCategory);
router.patch("/event-types/:id", updateAdminEventCategory);
router.delete("/event-types/:id", deleteAdminEventCategory);

export default router;
