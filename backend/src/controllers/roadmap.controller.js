import { asyncHandler } from "../utils/async-handler.js";
import { getRoadmapProgress, listRoadmaps, saveRoadmapProgress } from "../services/roadmap.service.js";

export const list = asyncHandler(async (request, response) => {
  const items = await listRoadmaps(request.query.domain);
  response.json({ items });
});

export const progress = asyncHandler(async (request, response) => {
  const progress = await getRoadmapProgress(request.user._id, request.query.domain);
  response.json({ progress });
});

export const saveProgress = asyncHandler(async (request, response) => {
  const progress = await saveRoadmapProgress(
    request.user._id,
    request.body.domain,
    request.body.completedSteps,
  );
  response.json({ progress });
});
