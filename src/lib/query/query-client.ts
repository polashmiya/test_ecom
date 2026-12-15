import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query';
import { isStoreApiError } from '@/lib/api/errors';
import { emitApiError } from './api-error-events';

/**
 * One retry for network blips and 5xx; never for 4xx, validation or 429
 * (the guide says to wait for Retry-After, not to retry in a loop).
 */
function shouldRetry(failureCount: number, error: unknown): boolean {
  if (!isStoreApiError(error)) return failureCount < 1;
  if (error.code === 'NETWORK' || error.code === 'SERVER_ERROR') return failureCount < 1;
  return false;
}

export function createQueryClient(): QueryClient {
  return new QueryClient({
    queryCache: new QueryCache({ onError: (error) => emitApiError(error) }),
    mutationCache: new MutationCache({ onError: (error) => emitApiError(error) }),
    defaultOptions: {
      queries: {
        staleTime: 60_000,
        gcTime: 5 * 60_000,
        refetchOnWindowFocus: false,
        retry: shouldRetry,
      },
    },
  });
}
