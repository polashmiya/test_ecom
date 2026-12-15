import { env } from '@/config/env';
import { storeConfig } from '@/config/store';
import { StoreApiError } from './errors';
import type { QueryParams, StoreEnvelope } from './types';

/** Base path of the public Store API (backend guide 3). */
export const STORE_API_PATH = '/api/store/v1';

/**
 * While the API is rate limiting us (HTTP 429), calls fail fast here instead of
 * hitting the server again before Retry-After has passed (guide 3.8).
 * Reads and cart writes have separate budgets on the server, so too many cart
 * clicks must not block the catalog.
 */
const rateLimitedUntil = { read: 0, write: 0 };

function parseRetryAfter(header: string | null): number {
  const seconds = header ? Number(header) : NaN;
  if (Number.isFinite(seconds) && seconds > 0) return Math.ceil(seconds);
  const date = header ? Date.parse(header) : NaN;
  if (Number.isFinite(date)) return Math.max(1, Math.ceil((date - Date.now()) / 1000));
  // Cross-origin responses only expose Retry-After if the server lists it in
  // Access-Control-Expose-Headers; otherwise fall back to the documented minute.
  return storeConfig.rateLimitFallbackSeconds;
}

function rateLimitError(seconds: number): StoreApiError {
  return new StoreApiError({
    status: 429,
    code: 'RATE_LIMITED',
    message: 'Too many requests. Please try again in a minute.',
    retryAfterSeconds: seconds,
  });
}

export function buildStoreUrl(path: string, params?: QueryParams): string {
  const url = new URL(`${env.apiBaseUrl}${STORE_API_PATH}${path}`);
  if (params) {
    for (const [key, value] of Object.entries(params)) {
      if (value === undefined || value === null || value === '') continue;
      url.searchParams.set(key, String(value));
    }
  }
  return url.toString();
}

interface StoreRequest {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  params?: QueryParams;
  body?: unknown;
  headers?: Record<string, string>;
  signal?: AbortSignal;
}

/** GET a Store API endpoint and return its `data`. */
export function storeGet<T>(path: string, params?: QueryParams, init?: { signal?: AbortSignal }): Promise<T> {
  return storeRequest<T>(path, { params, signal: init?.signal });
}

/**
 * Call a Store API endpoint and return its `data`. Anonymous: no cookies, no
 * credentials (guide 0.2 rule 1). Throws StoreApiError for every failure.
 */
export async function storeRequest<T>(path: string, request: StoreRequest = {}): Promise<T> {
  const { method = 'GET', params, body: payload, headers, signal } = request;
  const budget = method === 'GET' ? 'read' : 'write';
  const waitSeconds = Math.ceil((rateLimitedUntil[budget] - Date.now()) / 1000);
  if (waitSeconds > 0) throw rateLimitError(waitSeconds);

  let response: Response;
  try {
    response = await fetch(buildStoreUrl(path, params), {
      method,
      headers: {
        Accept: 'application/json',
        ...(payload === undefined ? {} : { 'Content-Type': 'application/json' }),
        ...headers,
      },
      body: payload === undefined ? undefined : JSON.stringify(payload),
      credentials: 'omit',
      signal,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') throw error;
    throw new StoreApiError({ status: 0, code: 'NETWORK', message: 'The store could not be reached.' });
  }

  if (response.status === 429) {
    const seconds = parseRetryAfter(response.headers.get('Retry-After'));
    rateLimitedUntil[budget] = Date.now() + seconds * 1000;
    throw rateLimitError(seconds);
  }

  let body: StoreEnvelope<T> | null = null;
  try {
    body = (await response.json()) as StoreEnvelope<T>;
  } catch {
    body = null;
  }

  if (!body || typeof body.success !== 'boolean') {
    throw new StoreApiError({
      status: response.status,
      code: response.status >= 500 ? 'SERVER_ERROR' : 'BAD_RESPONSE',
      message: `Unexpected response (HTTP ${response.status}).`,
    });
  }

  if (!response.ok || !body.success) {
    throw new StoreApiError({
      status: response.status,
      code: body.errorCode ?? (response.status >= 500 ? 'SERVER_ERROR' : 'VALIDATION'),
      message: body.message,
    });
  }

  return body.data as T;
}
