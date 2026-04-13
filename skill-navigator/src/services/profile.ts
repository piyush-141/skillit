import { apiClient } from "@/lib/api-client";
import type { UserProfile } from "@/types/domain";

export type SavedItemType = "internship" | "project";

export const profileService = {
  updatePreferences(preferredDomains: string[]) {
    return apiClient<{ user: UserProfile }>("/users/preferences", {
      method: "PATCH",
      body: { preferredDomains },
    });
  },
  saveItem(itemType: SavedItemType, itemId: string) {
    return apiClient<{ user: UserProfile }>("/users/saved-items", {
      method: "POST",
      body: { itemType, itemId },
    });
  },
  removeItem(itemType: SavedItemType, itemId: string) {
    return apiClient<{ user: UserProfile }>("/users/saved-items", {
      method: "DELETE",
      body: { itemType, itemId },
    });
  },
};
