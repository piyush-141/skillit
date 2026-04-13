import { Router } from "express";
import { getById, list } from "../controllers/internship.controller.js";
import { validate } from "../middlewares/validate.middleware.js";
import { internshipSchemas } from "../utils/validators.js";

const router = Router();

router.get("/", validate(internshipSchemas.list), list);
router.get("/:internshipId", getById);

export default router;
