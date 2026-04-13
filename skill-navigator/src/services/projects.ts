import { apiClient } from "@/lib/api-client";
import type { ProjectListResponse } from "@/types/domain";

export interface ProjectFilters {
  difficulty?: string;
  domain?: string;
}

export const projectService = {
  list(filters: ProjectFilters = {}) {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value) {
        params.set(key, value);
      }
    });

    const query = params.toString();
    return apiClient<ProjectListResponse>(`/projects${query ? `?${query}` : ""}`);
  },
};
