import { ENDPOINTS } from "@/constant/endpoint";
import { setAuthToken } from "@/lib/auth-storage";
import { api } from "@/lib/axios";
import type {
  LoginInput,
  LoginResponse,
  MeResponse,
  RegisterInput,
  RegisterResponse,
} from "@/types/auth";

type RequestOptions = { signal?: AbortSignal };

export async function registerUser(
  input: RegisterInput,
): Promise<RegisterResponse> {
  const res = await api.post<RegisterResponse>(ENDPOINTS.AUTH.REGISTER, input);
  return res.data;
}

export async function loginUser(input: LoginInput): Promise<LoginResponse> {
  const res = await api.post<LoginResponse>(ENDPOINTS.AUTH.LOGIN, input);
  if (res.data.data?.token) {
    setAuthToken(res.data.data.token);
  }
  return res.data;
}

export async function getMe({ signal }: RequestOptions = {}): Promise<MeResponse> {
  const res = await api.get<MeResponse>(ENDPOINTS.AUTH.ME, { signal });
  return res.data;
}
