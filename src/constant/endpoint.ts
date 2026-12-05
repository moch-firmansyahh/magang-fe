export const ENDPOINTS = {
  HEALTH: "/",
  AUTH: {
    REGISTER: "/auth/register",
    LOGIN: "/auth/login",
    ME: "/auth/me",
  },
  SUBMISSIONS: {
    LIST: "/submissions",
    CREATE: (taskType?: string) =>
      taskType ? `/submissions/${encodeURIComponent(taskType)}` : "/submissions",
    DETAIL: (id: number) => `/submissions/${id}`,
    UPDATE: (id: number) => `/submissions/${id}`,
    DELETE: (id: number) => `/submissions/${id}`,
  },
} as const;
