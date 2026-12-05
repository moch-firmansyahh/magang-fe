import { z } from "zod";

export const honoErrorResponseSchema = z.object({
  status: z.literal("fail"),
  message: z.string(),
  errors: z.record(z.string(), z.array(z.string())).optional(),
});

export function parseResponse<T extends z.ZodType>(
  schema: T,
  data: unknown,
): z.output<T> {
  const parsed = schema.safeParse(data);
  if (!parsed.success) {
    throw new Error("Respons server tidak sesuai kontrak API");
  }
  return parsed.data;
}
