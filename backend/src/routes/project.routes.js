import { Router } from "express";
import { list } from "../controllers/project.controller.js";
import { validate } from "../middlewares/validate.middleware.js";
import { projectSchemas } from "../utils/validators.js";

const router = Router();

router.get("/", validate(projectSchemas.list), list);

export default router;
