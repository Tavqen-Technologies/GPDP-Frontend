export interface QueryCacheStrategy {
  staleTime: number;
  gcTime: number;
  retry: number;
  refetchOnWindowFocus: boolean;
}

const MINUTE = 60 * 1000;

/**
 * Tiered TanStack Query caching policies tuned for low-bandwidth rural networks.
 * User-specific queries use shorter staleTime and must remain isolated per session.
 */
export const QUERY_CONFIG = {
  default: {
    staleTime: 1 * MINUTE,
    gcTime: 5 * MINUTE,
    retry: 1,
    refetchOnWindowFocus: false,
  } satisfies QueryCacheStrategy,
  strategies: {
    publicNotices: {
      staleTime: 5 * MINUTE,
      gcTime: 15 * MINUTE,
      retry: 1,
      refetchOnWindowFocus: false,
    },
    governmentSchemes: {
      staleTime: 15 * MINUTE,
      gcTime: 30 * MINUTE,
      retry: 1,
      refetchOnWindowFocus: false,
    },
    villageStatistics: {
      staleTime: 10 * MINUTE,
      gcTime: 30 * MINUTE,
      retry: 1,
      refetchOnWindowFocus: false,
    },
    complaintDetails: {
      staleTime: 30 * 1000,
      gcTime: 5 * MINUTE,
      retry: 1,
      refetchOnWindowFocus: false,
    },
    notifications: {
      staleTime: 30 * 1000,
      gcTime: 3 * MINUTE,
      retry: 1,
      refetchOnWindowFocus: false,
    },
    userProfile: {
      staleTime: 2 * MINUTE,
      gcTime: 5 * MINUTE,
      retry: 0,
      refetchOnWindowFocus: false,
    },
  } satisfies Record<string, QueryCacheStrategy>,
} as const;
