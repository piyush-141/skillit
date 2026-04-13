import { Router } from "express";
import { search } from "../controllers/company.controller.js";
import { companySearchLimiter } from "../middlewares/rate-limit.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { companySchemas } from "../utils/validators.js";

const router = Router();

router.get("/search", companySearchLimiter, validate(companySchemas.search), search);

export default router;
