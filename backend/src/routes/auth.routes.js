import { Router } from "express";
import { googleLogin, login, me, register } from "../controllers/auth.controller.js";
import { requireAuth } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { authSchemas } from "../utils/validators.js";

const router = Router();

router.post("/register", validate(authSchemas.register), register);
router.post("/login", validate(authSchemas.login), login);
router.post("/google", validate(authSchemas.google), googleLogin);
router.get("/me", requireAuth, me);

export default router;
