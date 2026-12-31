import { Router } from "express";
import multer from "multer";
import {
  createGreeting,
  deleteGreetingMusic,
  deleteMyGreeting,
  getGreetingBySlug,
  listGreetingMusic,
  listMyGreetings,
  updateGreetingSharePreview,
  updateMyGreeting,
  uploadGreetingMusic,
  uploadGreetingPhoto,
} from "../controllers/greetingController.js";
import { authenticate, authorize } from "../middleware/auth.js";

const router = Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 20 * 1024 * 1024 },
});
const audioUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 15 * 1024 * 1024 },
});

// Music library (public read, admin upload/delete) — must stay before /:slug
router.get("/music", listGreetingMusic);
router.post(
  "/music",
  authenticate,
  authorize("ADMIN"),
  audioUpload.single("file"),
  uploadGreetingMusic
);
router.delete("/music/:id", authenticate, authorize("ADMIN"), deleteGreetingMusic);

// Authenticated owner's saved wishes — must stay before /:slug
router.get("/mine", authenticate, listMyGreetings);

// Public recipient view (no login required)
router.get("/:slug", getGreetingBySlug);

// Creating/uploading/deleting greetings requires a logged-in account
router.post("/upload", authenticate, upload.single("file"), uploadGreetingPhoto);
router.post("/", authenticate, createGreeting);
router.put("/:slug", authenticate, updateMyGreeting);
router.patch("/:slug/share-preview", authenticate, updateGreetingSharePreview);
router.delete("/:slug", authenticate, deleteMyGreeting);

export default router;
