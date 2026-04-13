import { Router } from "express";
import { removeItem, saveItem, updatePreferences } from "../controllers/user.controller.js";
import { requireAuth } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { userSchemas } from "../utils/validators.js";

const router = Router();

router.use(requireAuth);
router.patch("/preferences", validate(userSchemas.preferences), updatePreferences);
router.post("/saved-items", validate(userSchemas.savedItems), saveItem);
router.delete("/saved-items", validate(userSchemas.savedItems), removeItem);

export default router;
