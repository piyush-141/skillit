import { Router } from "express";
import { list, progress, saveProgress } from "../controllers/roadmap.controller.js";
import { requireAuth } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { roadmapSchemas } from "../utils/validators.js";

const router = Router();

router.get("/", validate(roadmapSchemas.list), list);
router.get("/progress", requireAuth, validate(roadmapSchemas.progressList), progress);
router.post("/progress", requireAuth, validate(roadmapSchemas.progressSave), saveProgress);

export default router;
