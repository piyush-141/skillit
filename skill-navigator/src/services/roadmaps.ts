import { apiClient } from "@/lib/api-client";
import type {
  RoadmapListResponse,
  RoadmapProgressResponse,
} from "@/types/domain";

export const roadmapService = {
  list(domain?: string) {
    const params = new URLSearchParams();
    if (domain) {
      params.set("domain", domain);
    }

    const query = params.toString();
    return apiClient<RoadmapListResponse>(`/roadmaps${query ? `?${query}` : ""}`);
  },
  getProgress(domain: string) {
    const params = new URLSearchParams({ domain });
    return apiClient<RoadmapProgressResponse>(`/roadmaps/progress?${params.toString()}`);
  },
  saveProgress(domain: string, completedSteps: string[]) {
    return apiClient<RoadmapProgressResponse>("/roadmaps/progress", {
      method: "POST",
      body: { domain, completedSteps },
    });
  },
};
