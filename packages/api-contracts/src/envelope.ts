/**
 * Shared response envelope shapes — see
 * docs/architecture/API_SPECIFICATION_V3.md "Response conventions."
 */

export type ApiSuccess<T> = {
  data: T;
  meta?: { page: number; pageSize: number; total: number };
};

export type ApiError = {
  error: { code: string; message: string; details?: unknown };
};
