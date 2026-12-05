export const ROUTES = {
  home: "/",
  login: "/login",
  register: "/register",
  submissions: "/tugas",
  submissionDetail: (id: number) => `/tugas/${id}`,
  submissionEdit: (id: number) => `/tugas/${id}/edit`,
} as const;
