import { Router } from "express";
import multer from "multer";
import {
  deleteMedia,
  listMediaByEvent,
  proxyMediaImage,
  uploadMedia,
} from "../controllers/mediaController.js";
import { authenticate } from "../middleware/auth.js";

const router = Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
});

router.get("/proxy", proxyMediaImage);

router.use(authenticate);
router.get("/event/:eventId", listMediaByEvent);
router.post("/upload", upload.single("file"), uploadMedia);
router.delete("/:id", deleteMedia);

export default router;
