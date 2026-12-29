import { Router } from "express";
import multer from "multer";
import {
  archiveTemplate,
  createCategory,
  createTemplate,
  deleteCategory,
  deleteTemplate,
  duplicateTemplate,
  getTemplate,
  listAdminCategories,
  listAdminTemplates,
  listMyAccessibleTemplates,
  listPublicCategories,
  listTemplateAudio,
  listTemplates,
  publishTemplate,
  restoreTemplate,
  unpublishTemplate,
  updateCategory,
  updateTemplate,
  uploadTemplateAudio,
  uploadTemplateImage,
} from "../controllers/templateController.js";
import { authenticate, authorize } from "../middleware/auth.js";

const router = Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
});
const audioUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 15 * 1024 * 1024 },
});

// Public routes (only published templates & active categories)
router.get("/", listTemplates);
router.get("/categories", listPublicCategories);
router.get("/my-access", authenticate, listMyAccessibleTemplates);

// Admin routes (must be placed before /:idOrSlug)
router.get("/admin/all", authenticate, authorize("ADMIN"), listAdminTemplates);
router.get("/admin/categories", authenticate, authorize("ADMIN"), listAdminCategories);
router.get("/audio-library", authenticate, authorize("ADMIN"), listTemplateAudio);
router.post("/upload-image", authenticate, authorize("ADMIN"), upload.single("file"), uploadTemplateImage);
router.post("/upload-audio", authenticate, authorize("ADMIN"), audioUpload.single("file"), uploadTemplateAudio);

router.post("/categories", authenticate, authorize("ADMIN"), createCategory);
router.patch("/categories/:id", authenticate, authorize("ADMIN"), updateCategory);
router.delete("/categories/:id", authenticate, authorize("ADMIN"), deleteCategory);

router.post("/", authenticate, authorize("ADMIN"), createTemplate);
router.patch("/:id", authenticate, authorize("ADMIN"), updateTemplate);
router.post("/:id/duplicate", authenticate, authorize("ADMIN"), duplicateTemplate);
router.post("/:id/publish", authenticate, authorize("ADMIN"), publishTemplate);
router.post("/:id/unpublish", authenticate, authorize("ADMIN"), unpublishTemplate);
router.post("/:id/archive", authenticate, authorize("ADMIN"), archiveTemplate);
router.post("/:id/restore", authenticate, authorize("ADMIN"), restoreTemplate);
router.delete("/:id", authenticate, authorize("ADMIN"), deleteTemplate);

// Public single template lookup
router.get("/:idOrSlug", getTemplate);

export default router;
