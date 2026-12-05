"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useSyncExternalStore } from "react";
import { authKeys, submissionKeys } from "@/constant/query-keys";
import { ROUTES } from "@/constant/routes";
import {
  clearAuthToken,
  getAuthToken,
  getAuthTokenServerSnapshot,
  subscribeAuthToken,
} from "@/lib/auth-storage";
import { getMe, loginUser, registerUser } from "@/services/auth.service";
import type {
  AuthUser,
  LoginInput,
  LoginResponse,
  RegisterInput,
  RegisterResponse,
} from "@/types/auth";

export function useAuthToken(): string | null {
  return useSyncExternalStore(
    subscribeAuthToken,
    getAuthToken,
    getAuthTokenServerSnapshot,
  );
}

export function useMe() {
  const token = useAuthToken();

  const query = useQuery<AuthUser, Error>({
    queryKey: authKeys.me(),
    queryFn: async ({ signal }) => {
      const res = await getMe({ signal });
      if (!res.data) {
        throw new Error(res.message || "Profil user tidak ditemukan");
      }
      return res.data;
    },
    enabled: Boolean(token),
  });

  return {
    ...query,
    hasToken: Boolean(token),
    isAuthenticated: Boolean(token) && Boolean(query.data),
  };
}

export function useRegister() {
  return useMutation<RegisterResponse, Error, RegisterInput>({
    mutationKey: ["auth", "register"],
    mutationFn: registerUser,
  });
}

export function useLogin() {
  const queryClient = useQueryClient();

  return useMutation<LoginResponse, Error, LoginInput>({
    mutationKey: ["auth", "login"],
    mutationFn: loginUser,
    onSuccess: (res) => {
      if (res.data?.user) {
        queryClient.setQueryData(authKeys.me(), res.data.user);
      }
      return queryClient.invalidateQueries({ queryKey: submissionKeys.all });
    },
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  const router = useRouter();

  return () => {
    clearAuthToken();
    queryClient.removeQueries({ queryKey: authKeys.all });
    queryClient.removeQueries({ queryKey: submissionKeys.all });
    router.replace(ROUTES.login);
  };
}
