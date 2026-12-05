import { z } from "zod";
import { USER_ROLES } from "@/types/submission";

export const AUTH_NAME_MIN_LENGTH = 3;
export const AUTH_NAME_MAX_LENGTH = 100;
export const AUTH_EMAIL_MAX_LENGTH = 150;
export const AUTH_PASSWORD_MIN_LENGTH = 8;
export const AUTH_PASSWORD_MAX_LENGTH = 100;

export const registerSchema = z.object({
  name: z
    .string({ error: "Nama wajib diisi!" })
    .trim()
    .min(AUTH_NAME_MIN_LENGTH, "Nama minimal 3 karakter!")
    .max(AUTH_NAME_MAX_LENGTH, "Nama maksimal 100 karakter!"),
  email: z
    .string({ error: "Email wajib diisi!" })
    .trim()
    .toLowerCase()
    .email("Format email tidak valid!")
    .max(AUTH_EMAIL_MAX_LENGTH, "Email maksimal 150 karakter!"),
  nim: z
    .string({ error: "NIM wajib diisi!" })
    .trim()
    .min(1, "NIM wajib diisi!")
    .refine(
      (val) => /^\d+$/.test(val) && Number(val) > 0,
      "NIM harus bilangan bulat positif (> 0)!",
    )
    .transform((val) => Number(val)),
  role: z.enum(USER_ROLES, {
    error: `Role harus bernilai: ${USER_ROLES.join(", ")}!`,
  }),
  password: z
    .string({ error: "Password wajib diisi!" })
    .min(AUTH_PASSWORD_MIN_LENGTH, "Password minimal 8 karakter!")
    .max(AUTH_PASSWORD_MAX_LENGTH, "Password maksimal 100 karakter!"),
});

export const loginSchema = z.object({
  name: z
    .string({ error: "Nama wajib diisi!" })
    .trim()
    .min(1, "Nama tidak boleh kosong!"),
  password: z
    .string({ error: "Password wajib diisi!" })
    .min(1, "Password tidak boleh kosong!"),
});
