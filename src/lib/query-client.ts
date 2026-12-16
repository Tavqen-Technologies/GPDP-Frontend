import { isServer, MutationCache, QueryCache, QueryClient } from '@tanstack/react-query';
import { QUERY_CONFIG } from '@/config/query.config';
import { logSafeError } from './errors';
import { QUERY_KEYS } from './query-keys';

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
        retry: QUERY_CONFIG.default.retry,
        refetchOnWindowFocus: QUERY_CONFIG.default.refetchOnWindowFocus,
      },
      mutations: {
        retry: 0,
      },
    },
  });
}

let browserQueryClient: QueryClient | undefined;

/**
 * Returns an isolated QueryClient per SSR request on the server,
 * and reuses a singleton QueryClient in the browser.
 */
export function getQueryClient(): QueryClient {
  if (isServer) {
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
  if (isServer || !browserQueryClient) {
    return;
  }

  browserQueryClient.removeQueries({
    queryKey: QUERY_KEYS.userScoped.all,
  });
}
