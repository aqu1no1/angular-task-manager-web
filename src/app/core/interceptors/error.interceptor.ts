import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';

import { API_BASE_URL } from '@core/config/api-base-url';
import { ApiError, FieldErrors } from '@core/http/api-error';

interface ProblemDetails {
  detail?: unknown;
  title?: unknown;
  errors?: unknown;
  traceId?: unknown;
  code?: unknown;
}

const text = (value: unknown): string | undefined =>
  typeof value === 'string' && value.trim() !== '' ? value : undefined;

function camelCase(field: string): string {
  return field
    .split('.')
    .map((part) => part.charAt(0).toLowerCase() + part.slice(1))
    .join('.');
}

function fieldErrorsOf(errors: unknown): FieldErrors {
  if (typeof errors !== 'object' || errors === null) return {};
  return Object.fromEntries(
    Object.entries(errors)
      .filter((entry): entry is [string, unknown[]] => Array.isArray(entry[1]))
      .map(([field, messages]) => [
        camelCase(field),
        messages.filter((message): message is string => typeof message === 'string'),
      ]),
  );
}

export function toApiError(response: HttpErrorResponse): ApiError {
  const body: ProblemDetails =
    typeof response.error === 'object' && response.error !== null ? response.error : {};

  return new ApiError(
    response.status,
    text(body.detail) ?? text(body.title) ?? null,
    fieldErrorsOf(body.errors),
    text(body.traceId) ?? null,
    text(body.code),
  );
}

export const errorInterceptor: HttpInterceptorFn = (request, next) => {
  const baseUrl = inject(API_BASE_URL);
  if (!request.url.startsWith(baseUrl)) return next(request);

  return next(request).pipe(
    catchError((error: unknown) =>
      throwError(() => (error instanceof HttpErrorResponse ? toApiError(error) : error)),
    ),
  );
};
