import type { ApiPaginatedResponse, ApiResponse } from "./base-response";

export const COURSE_CODES = [
  "ALPRO",
  "BASDAT",
  "PBO",
  "STRUKDAT",
  "JARKOM",
  "RPL",
  "KALKULUS",
  "MATDIS",
  "WEB",
  "SISOP",
] as const;

export const TASK_TYPES = [
  "teori",
  "praktikum",
  "uts",
  "uas",
  "kuis",
] as const;

export const USER_ROLES = ["mahasiswa"] as const;

export type CourseCode = (typeof COURSE_CODES)[number];
export type TaskType = (typeof TASK_TYPES)[number];
export type UserRole = (typeof USER_ROLES)[number];

export type SubmissionAllowedMimeType =
  | "image/jpeg"
  | "image/png"
  | "image/webp"
  | "application/pdf";

export type Submission = {
  id: number;
  publicID: string;
  userId: number | null;
  courseCode: string;
  taskType: string | null;
  role: string;
  nim: number;
  fileUrl: string | null;
  fileKey: string | null;
  mimeType: string | null;
  fileSize: number | null;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
};

export type SubmissionFilter = {
  page: number;
  limit: number;
  courseCode?: CourseCode;
  taskType?: TaskType;
};

// Payload terstruktur untuk endpoint POST /submissions/:taskType?
export type CreateSubmissionInput = {
  courseCode: CourseCode;
  taskType?: TaskType;
  role: UserRole;
  nim: number;
  file?: File | null;
};

// Payload terstruktur untuk endpoint PUT /submissions/:id
export type UpdateSubmissionInput = {
  courseCode?: CourseCode;
  file?: File | null;
};

export type SubmissionResponse = ApiResponse<Submission>;
export type SubmissionListResponse = ApiPaginatedResponse<Submission>;
