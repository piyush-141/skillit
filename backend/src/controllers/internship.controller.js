import { asyncHandler } from "../utils/async-handler.js";
import { getInternshipById, listInternships } from "../services/internship.service.js";

export const list = asyncHandler(async (request, response) => {
  const data = await listInternships(request.query);
  response.json(data);
});

export const getById = asyncHandler(async (request, response) => {
  const internship = await getInternshipById(request.params.internshipId);
  response.json({ internship });
});
