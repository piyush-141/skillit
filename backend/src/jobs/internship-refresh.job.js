import { refreshInternships } from "../services/internship.service.js";

export async function processInternshipRefreshJob() {
  const upserted = await refreshInternships();
  return { upserted };
}
