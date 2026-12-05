import type { ApiResponse } from "./base-response";

export type AuthUser = {
  id: number;
  publicID: string;
  name: string;
  email: string;
  nim: number;
  role: string;
  createdAt: string;
  updatedAt: string;
};

export type RegisterFormValues = {
  name: string;
  email: string;
  nim: string;
  role: "mahasiswa";
  password: string;
};

export type RegisterInput = {
  name: string;
  email: string;
  nim: number;
  role: "mahasiswa";
  password: string;
};

export type LoginInput = {
  name: string;
  password: string;
};

export type LoginData = {
  token: string;
  tokenType: "Bearer";
  user: AuthUser;
};

export type RegisterResponse = ApiResponse<AuthUser>;
export type LoginResponse = ApiResponse<LoginData>;
export type MeResponse = ApiResponse<AuthUser>;
