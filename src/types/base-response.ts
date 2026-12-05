export type ApiStatus = "success" | "fail";

export type ApiValidationErrors = Record<string, string[]>;

export type PaginationMeta = {
  page: number;
  limit: number;
  totalData: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
};

export type ApiResponse<T = unknown> = {
  status: ApiStatus;
  message: string;
  data?: T;
  errors?: ApiValidationErrors;
};

export type ApiPaginatedResponse<T> = {
  status: ApiStatus;
  message: string;
  data: T[];
  meta: PaginationMeta;
};

export type HealthCheckResponse = {
  status: "ok";
  message: string;
};
