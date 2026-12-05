import type { SubmissionFilter } from "@/types/submission";

export const authKeys = {
  all: ["auth"] as const,
  me: () => [...authKeys.all, "me"] as const,
};

export const submissionKeys = {
  all: ["submissions"] as const,
  health: () => [...submissionKeys.all, "health"] as const,
  lists: () => [...submissionKeys.all, "list"] as const,
  list: (filters: SubmissionFilter) =>
    [...submissionKeys.lists(), filters] as const,
  details: () => [...submissionKeys.all, "detail"] as const,
  detail: (id: number) => [...submissionKeys.details(), id] as const,
};
