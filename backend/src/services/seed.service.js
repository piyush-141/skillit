import { Project } from "../models/Project.js";
import { Roadmap } from "../models/Roadmap.js";
import { defaultProjects, defaultRoadmaps } from "../utils/seed-data.js";
import { logger } from "../utils/logger.js";

export async function ensureSeedData() {
  const [roadmapCount, projectCount] = await Promise.all([
    Roadmap.countDocuments(),
    Project.countDocuments(),
  ]);

  if (!roadmapCount) {
    await Roadmap.insertMany(defaultRoadmaps);
    logger.info("Seeded default roadmaps");
  }

  if (!projectCount) {
    await Project.insertMany(defaultProjects);
    logger.info("Seeded default projects");
  }
}
