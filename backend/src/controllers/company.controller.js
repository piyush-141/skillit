import { asyncHandler } from "../utils/async-handler.js";
import { searchCompany } from "../services/company.service.js";

export const search = asyncHandler(async (request, response) => {
  const data = await searchCompany(request.query.q);
  response.json(data);
});
