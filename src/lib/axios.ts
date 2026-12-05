import axios from "axios";
import { ENDPOINTS } from "@/constant/endpoint";
import { NEXT_PUBLIC_API_URL } from "@/constant/env";
import { clearAuthToken, getAuthToken } from "@/lib/auth-storage";

const REQUEST_TIMEOUT_MS = 10_000;

export const api = axios.create({
  baseURL: NEXT_PUBLIC_API_URL,
  timeout: REQUEST_TIMEOUT_MS,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use((config) => {
  const token = getAuthToken();
  if (token && !config.headers.Authorization) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      const requestUrl = error.config?.url ?? "";
      const isAuthCredentialRequest =
        requestUrl.includes(ENDPOINTS.AUTH.LOGIN) ||
        requestUrl.includes(ENDPOINTS.AUTH.REGISTER);

      if (!isAuthCredentialRequest) {
        clearAuthToken();
      }
    }
    return Promise.reject(error);
  },
);
