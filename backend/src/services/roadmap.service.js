import { Roadmap } from "../models/Roadmap.js";
import { User } from "../models/User.js";
import { UserProgress } from "../models/UserProgress.js";
import { AppError } from "../utils/app-error.js";

function serializeRoadmap(roadmap) {
  return {
    id: roadmap._id.toString(),
    domain: roadmap.domain,
    steps: roadmap.steps,
  };
}

function buildProgressResponse(domain, completedSteps, totalSteps) {
  return {
    domain,
    completedSteps,
    totalSteps,
    progressPercentage: totalSteps ? Math.round((completedSteps.length / totalSteps) * 100) : 0,
  };
}

export async function listRoadmaps(domain) {
  const query = domain ? { domain } : {};
  const roadmaps = await Roadmap.find(query).sort({ domain: 1 }).lean();
  return roadmaps.map(serializeRoadmap);
}

export async function getRoadmapProgress(userId, domain) {
  const roadmap = await Roadmap.findOne({ domain }).lean();
  if (!roadmap) {
    throw new AppError("Roadmap not found", 404);
  }

  const progress = await UserProgress.findOne({ userId, domain }).lean();
  return buildProgressResponse(domain, progress?.completedSteps ?? [], roadmap.steps.length);
}

export async function saveRoadmapProgress(userId, domain, completedSteps) {
  const roadmap = await Roadmap.findOne({ domain });
  if (!roadmap) {
    throw new AppError("Roadmap not found", 404);
  }

  const validStepIds = new Set(roadmap.steps.map((step) => step.id));
  const nextSteps = Array.from(new Set(completedSteps)).filter((stepId) => validStepIds.has(stepId));

  await UserProgress.findOneAndUpdate(
    { userId, domain },
    { userId, domain, completedSteps: nextSteps },
    { upsert: true, new: true, setDefaultsOnInsert: true },
  );

  const user = await User.findById(userId);
  if (!user) {
    throw new AppError("User not found", 404);
  }

  const existingProgress = user.roadmapProgress.find((item) => item.domain === domain);
  if (existingProgress) {
    existingProgress.completedSteps = nextSteps;
  } else {
    user.roadmapProgress.push({ domain, completedSteps: nextSteps });
  }

  await user.save();

  return buildProgressResponse(domain, nextSteps, roadmap.steps.length);
}
