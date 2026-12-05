"use client";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { submissionKeys } from "@/constant/query-keys";
import {
  createSubmission,
  deleteSubmission,
  getDetailSubmission,
  getHealthCheck,
  getListSubmissions,
  updateSubmission,
} from "@/services/submission.service";
import type { HealthCheckResponse } from "@/types/base-response";
import type {
  CreateSubmissionInput,
  Submission,
  SubmissionFilter,
  SubmissionListResponse,
  SubmissionResponse,
  UpdateSubmissionInput,
} from "@/types/submission";

export function useHealthCheck() {
  return useQuery<HealthCheckResponse, Error>({
    queryKey: submissionKeys.health(),
    queryFn: ({ signal }) => getHealthCheck({ signal }),
    retry: 1,
  });
}

export function useGetListSubmissions(
  filters: SubmissionFilter,
  enabled = true,
) {
  return useQuery<SubmissionListResponse, Error>({
    queryKey: submissionKeys.list(filters),
    queryFn: ({ signal }) => getListSubmissions(filters, { signal }),
    placeholderData: keepPreviousData,
    enabled,
  });
}

export function useGetDetailSubmission(id: number, enabled = true) {
  return useQuery<Submission, Error>({
    queryKey: submissionKeys.detail(id),
    queryFn: async ({ signal }) => {
      const res = await getDetailSubmission(id, { signal });
      if (!res.data) {
        throw new Error(res.message || "Data pengumpulan tugas tidak ditemukan");
      }
      return res.data;
    },
    enabled: enabled && Number.isInteger(id) && id > 0,
  });
}

export function useCreateSubmission() {
  const queryClient = useQueryClient();
  return useMutation<SubmissionResponse, Error, CreateSubmissionInput>({
    mutationKey: ["submissions", "create"],
    mutationFn: createSubmission,
    onSuccess: (res) => {
      if (res.data) {
        queryClient.setQueryData(submissionKeys.detail(res.data.id), res.data);
      }
      return queryClient.invalidateQueries({
        queryKey: submissionKeys.lists(),
      });
    },
  });
}

type UpdateSubmissionVariables = { id: number; input: UpdateSubmissionInput };

export function useUpdateSubmission() {
  const queryClient = useQueryClient();
  return useMutation<SubmissionResponse, Error, UpdateSubmissionVariables>({
    mutationKey: ["submissions", "update"],
    mutationFn: ({ id, input }) => updateSubmission(id, input),
    onSuccess: (res, { id }) => {
      if (res.data) {
        queryClient.setQueryData(submissionKeys.detail(id), res.data);
      }
      return queryClient.invalidateQueries({
        queryKey: submissionKeys.lists(),
      });
    },
  });
}

export function useDeleteSubmission() {
  const queryClient = useQueryClient();
  return useMutation<SubmissionResponse, Error, number>({
    mutationKey: ["submissions", "delete"],
    mutationFn: deleteSubmission,
    onSuccess: (_res, id) => {
      queryClient.removeQueries({ queryKey: submissionKeys.detail(id) });
    },
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: submissionKeys.lists() }),
  });
}
