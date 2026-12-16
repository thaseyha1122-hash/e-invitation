import { Router } from "express";
import {
  createUser,
  deleteCustomer,
  getCustomerDetails,
  getPlatformStats,
  getSettings,
  listActivityLogs,
  listAllEvents,
  listAllPayments,
  listAllUsers,
  listCustomers,
  toggleCustomerStatus,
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
router.get("/customers", listCustomers);
router.get("/customers/:id", getCustomerDetails);
router.patch("/customers/:id/status", toggleCustomerStatus);
router.delete("/customers/:id", deleteCustomer);
router.get("/events", listAllEvents);
router.get("/payments", listAllPayments);
router.patch("/payments/:id/status", updatePaymentStatus);
router.get("/settings", getSettings);
router.put("/settings", upsertSetting);
router.get("/activity-logs", listActivityLogs);

export default router;
