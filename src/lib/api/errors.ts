import type { ClientErrorCode, StoreErrorCode } from './types';

export type ApiErrorCode = StoreErrorCode | ClientErrorCode;

/**
 * Every failed Store API call ends up as this error, so the UI can react to
 * `code` without parsing text (backend guide 0.2 rule 2):
 *  - 200 + success:false → VALIDATION (a wrong parameter, our bug)
 *  - 404 → *_NOT_FOUND (show a "not found" state)
 *  - 429 → RATE_LIMITED (wait `retryAfterSeconds`, never retry in a loop)
 *  - 500 → SERVER_ERROR (generic error with a retry button)
 */
export class StoreApiError extends Error {
  readonly status: number;
  readonly code: ApiErrorCode;
  readonly retryAfterSeconds: number | null;

  constructor(options: { status: number; code: ApiErrorCode; message: string; retryAfterSeconds?: number | null }) {
    super(options.message);
    this.name = 'StoreApiError';
    this.status = options.status;
    this.code = options.code;
    this.retryAfterSeconds = options.retryAfterSeconds ?? null;
  }

  get isNotFound(): boolean {
    return this.status === 404 || this.code.endsWith('_NOT_FOUND');
  }

  get isRateLimited(): boolean {
    return this.code === 'RATE_LIMITED';
  }
}

export function isStoreApiError(error: unknown): error is StoreApiError {
  return error instanceof StoreApiError;
}

export function hasErrorCode(error: unknown, ...codes: ApiErrorCode[]): boolean {
  return isStoreApiError(error) && codes.includes(error.code);
}
