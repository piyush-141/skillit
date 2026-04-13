import { createContext, useContext, useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { authService, type LoginPayload, type RegisterPayload } from "@/services/auth";
import { clearStoredToken, getStoredToken, setStoredToken } from "@/lib/auth-storage";
import type { UserProfile } from "@/types/domain";

interface AuthContextValue {
  user: UserProfile | null;
  token: string | null;
  isAuthenticated: boolean;
  authLoading: boolean;
  login: (payload: LoginPayload) => Promise<void>;
  register: (payload: RegisterPayload) => Promise<void>;
  loginWithGoogle: (credential: string) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(() => getStoredToken());
  const queryClient = useQueryClient();

  const meQuery = useQuery({
    queryKey: ["auth", "me"],
    queryFn: async () => {
      const response = await authService.me();
      return response.user;
    },
    enabled: Boolean(token),
    retry: false,
  });

  useEffect(() => {
    if (!token) {
      clearStoredToken();
      queryClient.removeQueries({ queryKey: ["auth", "me"] });
      return;
    }

    setStoredToken(token);
  }, [queryClient, token]);

  useEffect(() => {
    if (meQuery.isError) {
      setToken(null);
      clearStoredToken();
      queryClient.removeQueries({ queryKey: ["auth", "me"] });
    }
  }, [meQuery.isError, queryClient]);

  const applyAuthResponse = (nextToken: string, user: UserProfile) => {
    setToken(nextToken);
    setStoredToken(nextToken);
    queryClient.setQueryData(["auth", "me"], user);
  };

  const value: AuthContextValue = {
    user: token ? meQuery.data ?? null : null,
    token,
    isAuthenticated: Boolean(token && meQuery.data),
    authLoading: Boolean(token) && meQuery.isLoading,
    async login(payload) {
      const response = await authService.login(payload);
      applyAuthResponse(response.token, response.user);
    },
    async register(payload) {
      const response = await authService.register(payload);
      applyAuthResponse(response.token, response.user);
    },
    async loginWithGoogle(credential) {
      const response = await authService.google(credential);
      applyAuthResponse(response.token, response.user);
    },
    logout() {
      setToken(null);
      clearStoredToken();
      queryClient.clear();
    },
    async refreshUser() {
      await queryClient.invalidateQueries({ queryKey: ["auth", "me"] });
    },
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }

  return context;
}
