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
  updateUserRole,
  upsertSetting,
} from "../controllers/adminController.js";
import { authenticate, authorize } from "../middleware/auth.js";

const router = Router();

router.use(authenticate, authorize("ADMIN"));
router.get("/stats", getPlatformStats);
router.get("/users", listAllUsers);
router.post("/users", createUser);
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
router.get("/settings", getSettings);
router.put("/settings", upsertSetting);
router.get("/activity-logs", listActivityLogs);
router.get("/event-types", listAdminEventCategories);
router.post("/event-types", createAdminEventCategory);
router.patch("/event-types/:id", updateAdminEventCategory);
router.delete("/event-types/:id", deleteAdminEventCategory);

export default router;
