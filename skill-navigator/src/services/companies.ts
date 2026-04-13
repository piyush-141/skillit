import { apiClient } from "@/lib/api-client";
import type { CompanySearchResponse } from "@/types/domain";

export const companyService = {
  search(query: string) {
    const params = new URLSearchParams({ q: query });
    return apiClient<CompanySearchResponse>(`/companies/search?${params.toString()}`);
  },
};
