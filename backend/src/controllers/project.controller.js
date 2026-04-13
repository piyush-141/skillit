import { asyncHandler } from "../utils/async-handler.js";
import { listProjects } from "../services/project.service.js";

export const list = asyncHandler(async (request, response) => {
  const items = await listProjects(request.query);
  response.json({ items });
});
