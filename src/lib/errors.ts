import { isAxiosError } from "axios";
import { honoErrorResponseSchema } from "@/lib/validations/api";
import type { ApiValidationErrors } from "@/types/base-response";

function readApiError(
  error: unknown,
): { message: string; details?: string } | undefined {
  if (!isAxiosError(error)) return undefined;

  const parsed = honoErrorResponseSchema.safeParse(error.response?.data);
  if (!parsed.success) return undefined;

  const fieldMessages = parsed.data.errors
    ? Object.values(parsed.data.errors).flat().filter(Boolean)
    : [];

  return {
    message: parsed.data.message,
    details: fieldMessages.length > 0 ? fieldMessages.join("; ") : undefined,
  };
}

export function getHonoValidationErrors(
  error: unknown,
): ApiValidationErrors | undefined {
  if (!isAxiosError(error)) return undefined;
  const parsed = honoErrorResponseSchema.safeParse(error.response?.data);
  return parsed.success ? parsed.data.errors : undefined;
}

export function getErrorStatus(error: unknown): number | undefined {
  return isAxiosError(error) ? error.response?.status : undefined;
}

export function getErrorMessage(error: unknown): string {
  const apiError = readApiError(error);
  if (apiError) {
    return apiError.details
      ? `${apiError.message} ${apiError.details}`
      : apiError.message;
  }

  if (isAxiosError(error)) {
    if (error.response) return `Permintaan gagal (${error.response.status})`;
    if (error.code === "ERR_CANCELED") return "Permintaan dibatalkan";
    if (error.code === "ECONNABORTED" || error.code === "ETIMEDOUT") {
      return "Permintaan ke server melebihi batas waktu";
    }
    return "Tidak dapat terhubung ke server";
  }

  if (error instanceof Error && error.message) return error.message;
  return "Terjadi kesalahan yang tidak diketahui";
}
