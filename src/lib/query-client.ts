import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query';
import { QUERY_CONFIG } from '@/config/query.config';
import { AppApiError } from '@/services/api/errors';
import { logSafeError } from './errors';
import { QUERY_KEYS } from './query-keys';

function shouldRetryQuery(failureCount: number, error: unknown): boolean {
  if (error instanceof AppApiError && !error.retryable) {
    return false;
  }
  return failureCount < QUERY_CONFIG.default.retry;
}

function makeQueryClient(): QueryClient {
  return new QueryClient({
    queryCache: new QueryCache({
      onError: (error, query) => {
        logSafeError('QueryCache', error, { queryKey: query.queryKey });
      },
    }),
    mutationCache: new MutationCache({
      onError: (error) => {
        logSafeError('MutationCache', error);
      },
    }),
    defaultOptions: {
      queries: {
        staleTime: QUERY_CONFIG.default.staleTime,
        gcTime: QUERY_CONFIG.default.gcTime,
        retry: shouldRetryQuery,
        refetchOnWindowFocus: QUERY_CONFIG.default.refetchOnWindowFocus,
        refetchOnReconnect: false,
      },
      mutations: {
        retry: 0,
      },
    },
  });
}

let browserQueryClient: QueryClient | undefined;

/**
 * Returns a singleton QueryClient in browser SPA execution,
 * or an isolated QueryClient when invoked in server/Node environments.
 */
export function getQueryClient(): QueryClient {
  if (typeof window === 'undefined') {
    return makeQueryClient();
  }

  if (!browserQueryClient) {
    browserQueryClient = makeQueryClient();
  }

  return browserQueryClient;
}

/**
 * Clears all user-specific cached queries on logout or session reset
 * while leaving shared public caches intact.
 */
export function clearUserQueryCache(): void {
  if (typeof window === 'undefined' || !browserQueryClient) {
    return;
  }

  browserQueryClient.removeQueries({
    queryKey: QUERY_KEYS.userScoped.all,
  });
}
