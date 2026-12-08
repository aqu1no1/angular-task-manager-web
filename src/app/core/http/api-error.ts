export const API_ERROR_CODES = [
  'VALIDATION_FAILED',
  'TASK_NOT_FOUND',
  'INVALID_TRANSITION',
  'TASK_NOT_EDITABLE',
  'TASK_ARCHIVED',
  'TASK_NOT_COMPLETED',
  'TASK_NOT_ARCHIVED',
] as const;

export type ApiErrorCode = (typeof API_ERROR_CODES)[number];

export type FieldErrors = Record<string, string[]>;

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly detail: string | null,
    readonly fieldErrors: FieldErrors = {},
    readonly traceId: string | null = null,
    readonly code?: string,
  ) {
    super(detail ?? `HTTP ${status}`);
    this.name = 'ApiError';
  }

  get isNetworkError(): boolean {
    return this.status === 0;
  }
}

function isKnownCode(code: string | undefined): code is ApiErrorCode {
  return !!code && (API_ERROR_CODES as readonly string[]).includes(code);
}

export function apiErrorMessageKey(error: ApiError): string {
  if (isKnownCode(error.code)) return `errors.api.${error.code}`;
  if (error.isNetworkError) return 'errors.http.network';
  if (error.status === 400 || error.status === 404 || error.status === 409) {
    return `errors.http.${error.status}`;
  }
  return 'errors.http.500';
}
