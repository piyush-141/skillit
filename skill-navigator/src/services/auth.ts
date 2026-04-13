import { apiClient } from "@/lib/api-client";
import type { AuthResponse, UserProfile } from "@/types/domain";

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  preferredDomains: string[];
}

export const authService = {
  register(payload: RegisterPayload) {
    return apiClient<AuthResponse>("/auth/register", {
      method: "POST",
      body: payload,
    });
  },
  login(payload: LoginPayload) {
    return apiClient<AuthResponse>("/auth/login", {
      method: "POST",
      body: payload,
    });
  },
  google(credential: string) {
    return apiClient<AuthResponse>("/auth/google", {
      method: "POST",
      body: { credential },
    });
  },
  me() {
    return apiClient<{ user: UserProfile }>("/auth/me");
  },
};
