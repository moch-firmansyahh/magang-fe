import { ENDPOINTS } from "@/constant/endpoint";
import { api } from "@/lib/axios";
import type { HealthCheckResponse } from "@/types/base-response";
import type {
  CreateSubmissionInput,
  SubmissionFilter,
  SubmissionListResponse,
  SubmissionResponse,
  UpdateSubmissionInput,
} from "@/types/submission";

type RequestOptions = { signal?: AbortSignal };

function buildFileFormData(file?: File | null): FormData | undefined {
  if (!file) return undefined;
  const formData = new FormData();
  formData.append("file", file);
  return formData;
}

export async function getHealthCheck({
  signal,
}: RequestOptions = {}): Promise<HealthCheckResponse> {
  const res = await api.get<HealthCheckResponse>(ENDPOINTS.HEALTH, { signal });
  return res.data;
}

export async function getListSubmissions(
  filters: SubmissionFilter,
  { signal }: RequestOptions = {},
): Promise<SubmissionListResponse> {
  const res = await api.get<SubmissionListResponse>(ENDPOINTS.SUBMISSIONS.LIST, {
    params: {
      page: filters.page,
      limit: filters.limit,
      ...(filters.courseCode ? { courseCode: filters.courseCode } : {}),
      ...(filters.taskType ? { taskType: filters.taskType } : {}),
    },
    signal,
  });
  return res.data;
}

export async function getDetailSubmission(
  id: number,
  { signal }: RequestOptions = {},
): Promise<SubmissionResponse> {
  const res = await api.get<SubmissionResponse>(
    ENDPOINTS.SUBMISSIONS.DETAIL(id),
    { signal },
  );
  return res.data;
}

export async function createSubmission(
  input: CreateSubmissionInput,
): Promise<SubmissionResponse> {
  const body = buildFileFormData(input.file);

  const res = await api.post<SubmissionResponse>(
    ENDPOINTS.SUBMISSIONS.CREATE(input.taskType),
    body,
    {
      params: {
        role: input.role,
        nim: input.nim,
      },
      headers: {
        "X-Course": input.courseCode,
        // Hapus default application/json agar Axios membiarkan browser menyetel boundary FormData
        ...(body ? { "Content-Type": null } : {}),
      },
    },
  );
  return res.data;
}

export async function updateSubmission(
  id: number,
  input: UpdateSubmissionInput,
): Promise<SubmissionResponse> {
  const body = buildFileFormData(input.file);

  const res = await api.put<SubmissionResponse>(
    ENDPOINTS.SUBMISSIONS.UPDATE(id),
    body,
    {
      headers: {
        ...(input.courseCode ? { "X-Course": input.courseCode } : {}),
        ...(body ? { "Content-Type": null } : {}),
      },
    },
  );
  return res.data;
}

export async function deleteSubmission(
  id: number,
): Promise<SubmissionResponse> {
  const res = await api.delete<SubmissionResponse>(
    ENDPOINTS.SUBMISSIONS.DELETE(id),
  );
  return res.data;
}
