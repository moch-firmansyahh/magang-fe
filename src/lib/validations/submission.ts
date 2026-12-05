import { z } from "zod";
import { DEFAULT_LIMIT, DEFAULT_PAGE, MAX_LIMIT } from "@/constant/pagination";
import {
  COURSE_CODES,
  TASK_TYPES,
  type CourseCode,
  type SubmissionFilter,
  type TaskType,
} from "@/types/submission";

export const SUBMISSION_MAX_FILE_SIZE = 100 * 1024; // 100 KB
export const SUBMISSION_ALLOWED_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
] as const;

export const submissionIdSchema = z.coerce
  .number({ error: "ID pengumpulan tugas harus berupa angka!" })
  .int("ID pengumpulan tugas harus bilangan bulat!")
  .positive("ID pengumpulan tugas harus lebih besar dari 0!");

const optionalFileSchema = z
  .custom<File | null>(
    (val) => val === undefined || val === null || val instanceof File,
    { message: "Lampiran tugas harus berupa file!" },
  )
  .refine((file) => !file || file.size > 0, "File tugas tidak boleh kosong!")
  .refine(
    (file) => !file || file.size <= SUBMISSION_MAX_FILE_SIZE,
    "Ukuran file tugas maksimal 100 KB!",
  )
  .refine(
    (file) =>
      !file ||
      (SUBMISSION_ALLOWED_MIME_TYPES as readonly string[]).includes(file.type),
    "Format file tugas harus JPG, PNG, WEBP, atau PDF!",
  );

export const createSubmissionSchema = z.object({
  courseCode: z
    .string()
    .trim()
    .toUpperCase()
    .refine(
      (val): val is CourseCode =>
        (COURSE_CODES as readonly string[]).includes(val),
      `Kode mata kuliah (X-Course) wajib dipilih dari: ${COURSE_CODES.join(", ")}!`,
    ),
  taskType: z
    .string()
    .trim()
    .toLowerCase()
    .refine(
      (val) => val === "" || (TASK_TYPES as readonly string[]).includes(val),
      `Jenis tugas harus bernilai: ${TASK_TYPES.join(", ")}!`,
    )
    .transform((val): TaskType | undefined =>
      val === "" ? undefined : (val as TaskType),
    ),
  file: optionalFileSchema,
});

export type CreateSubmissionFormValues = z.input<typeof createSubmissionSchema>;
export type CreateSubmissionFormOutput = z.output<typeof createSubmissionSchema>;

export const updateSubmissionSchema = z
  .object({
    courseCode: z
      .string()
      .trim()
      .toUpperCase()
      .refine(
        (val) => val === "" || (COURSE_CODES as readonly string[]).includes(val),
        `Kode mata kuliah (X-Course) harus dipilih dari: ${COURSE_CODES.join(", ")}!`,
      )
      .transform((val): CourseCode | undefined =>
        val === "" ? undefined : (val as CourseCode),
      ),
    file: optionalFileSchema,
  })
  .refine((data) => Boolean(data.courseCode || data.file), {
    message:
      "Minimal pilih kode mata kuliah (X-Course) atau file tugas baru untuk diperbarui!",
    path: ["courseCode"],
  });

export type UpdateSubmissionFormValues = z.input<typeof updateSubmissionSchema>;

export function parseSubmissionSearchParams(
  params: URLSearchParams,
): SubmissionFilter {
  const rawPage = Number(params.get("page"));
  const page =
    Number.isInteger(rawPage) && rawPage > 0 ? rawPage : DEFAULT_PAGE;

  const rawLimit = Number(params.get("limit"));
  const limit =
    Number.isInteger(rawLimit) && rawLimit >= 1 && rawLimit <= MAX_LIMIT
      ? rawLimit
      : DEFAULT_LIMIT;

  const rawCourse = params.get("courseCode")?.trim().toUpperCase();
  const courseCode =
    rawCourse && (COURSE_CODES as readonly string[]).includes(rawCourse)
      ? (rawCourse as CourseCode)
      : undefined;

  const rawTaskType = params.get("taskType")?.trim().toLowerCase();
  const taskType =
    rawTaskType && (TASK_TYPES as readonly string[]).includes(rawTaskType)
      ? (rawTaskType as TaskType)
      : undefined;

  return {
    page,
    limit,
    ...(courseCode ? { courseCode } : {}),
    ...(taskType ? { taskType } : {}),
  };
}
