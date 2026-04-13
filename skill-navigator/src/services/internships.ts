import { apiClient } from "@/lib/api-client";
import type { Internship, InternshipListResponse } from "@/types/domain";

export interface InternshipFilters {
  domain?: string;
  mode?: string;
  stipend?: string;
  deadline?: string;
}

function buildQuery(filters: InternshipFilters) {
  const params = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (value) {
      params.set(key, value);
    }
  });

  const query = params.toString();
  return query ? `?${query}` : "";
}

export const internshipService = {
  list(filters: InternshipFilters = {}) {
    return apiClient<InternshipListResponse>(`/internships${buildQuery(filters)}`);
  },
  getById(internshipId: string) {
    return apiClient<{ internship: Internship }>(`/internships/${internshipId}`);
  },
};
