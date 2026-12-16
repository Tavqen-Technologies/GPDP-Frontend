import { environment } from './environment';

export const API_CONFIG = {
  baseUrl: environment.apiBaseUrl,
  timeoutMs: 15_000,
  uploadTimeoutMs: 45_000,
  enableMocks: environment.enableMocks,
  defaultHeaders: {
    Accept: 'application/json',
  },
  retryableHttpStatuses: [429, 503] as readonly number[],
  maxIdempotentRetries: 1,
} as const;
