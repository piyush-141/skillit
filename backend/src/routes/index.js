import { Router } from "express";
import authRoutes from "./auth.routes.js";
import internshipRoutes from "./internship.routes.js";
import companyRoutes from "./company.routes.js";
import roadmapRoutes from "./roadmap.routes.js";
import projectRoutes from "./project.routes.js";
import userRoutes from "./user.routes.js";

const router = Router();

router.get("/health", (_request, response) => {
  response.json({ status: "ok" });
});

router.use("/auth", authRoutes);
router.use("/internships", internshipRoutes);
router.use("/companies", companyRoutes);
router.use("/roadmaps", roadmapRoutes);
router.use("/projects", projectRoutes);
router.use("/users", userRoutes);

export default router;
