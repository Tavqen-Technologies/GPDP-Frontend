import axios, { AxiosHeaders, type AxiosInstance, type AxiosResponse } from 'axios';
import { API_CONFIG } from '@/config/api.config';
import { environment } from '@/config/environment';
import {
  AppApiError,
  extractErrorMetadata,
  normalizeHttpError,
  normalizeUnknownError,
} from './errors';
import type { ApiResponse, HttpMethod, RequestOptions } from './types';

const activeSubmissions = new Set<string>();

type AuthTokenProvider = () => string | null;
type ExtraHeadersProvider = () => Record<string, string> | null;
type UnauthorizedHandler = () => void;
type RefreshTokenHandler = () => Promise<boolean>;

let authHeaderProvider: AuthTokenProvider | null = null;
let extraHeadersProvider: ExtraHeadersProvider | null = null;
let unauthorizedHandler: UnauthorizedHandler | null = null;
let refreshTokenHandler: RefreshTokenHandler | null = null;
let inFlightRefreshPromise: Promise<boolean> | null = null;

/**
 * Registers authentication hooks without coupling the Axios client to Zustand stores.
 */
export function configureApiAuthHooks(hooks: {
  getToken?: AuthTokenProvider;
  getExtraHeaders?: ExtraHeadersProvider;
  onUnauthorized?: UnauthorizedHandler;
  refreshToken?: RefreshTokenHandler;
}): void {
  authHeaderProvider = hooks.getToken ?? null;
  extraHeadersProvider = hooks.getExtraHeaders ?? null;
  unauthorizedHandler = hooks.onUnauthorized ?? null;
  refreshTokenHandler = hooks.refreshToken ?? null;
}

function resolveBaseUrl(): string {
  const configured = API_CONFIG.baseUrl.replace(/\/+$/, '');
  if (typeof window === 'undefined' && configured.startsWith('/')) {
    return `http://localhost:4000${configured}`;
  }
  return configured;
}

/**
 * Centralized Axios instance shared across all feature API services.
 */
export const apiClient: AxiosInstance = axios.create({
  baseURL: resolveBaseUrl(),
  timeout: API_CONFIG.timeoutMs,
  withCredentials: true,
  headers: { ...API_CONFIG.defaultHeaders },
});

apiClient.interceptors.request.use((config) => {
  const headers = AxiosHeaders.from(config.headers);

  const token = authHeaderProvider?.();
  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const extraHeaders = extraHeadersProvider?.();
  if (extraHeaders) {
    for (const [key, value] of Object.entries(extraHeaders)) {
      if (!headers.has(key)) {
        headers.set(key, value);
      }
    }
  }

  if (config.data instanceof FormData) {
    headers.delete('Content-Type');
  } else if (config.data !== undefined && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  config.headers = headers;
  return config;
});

async function runSingleFlightRefresh(): Promise<boolean> {
  if (!refreshTokenHandler) return false;
  if (!inFlightRefreshPromise) {
    inFlightRefreshPromise = refreshTokenHandler()
      .catch(() => false)
      .finally(() => {
        inFlightRefreshPromise = null;
      });
  }
  return inFlightRefreshPromise;
}

function cleanParams(
  params?: Record<string, string | number | boolean | undefined>,
): Record<string, string | number | boolean> | undefined {
  if (!params) return undefined;
  const cleaned: Record<string, string | number | boolean> = {};
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== '') {
      cleaned[key] = value;
    }
  }
  return Object.keys(cleaned).length > 0 ? cleaned : undefined;
}

function buildSubmissionKey(
  method: HttpMethod,
  normalizedPath: string,
  params?: Record<string, string | number | boolean>,
): string {
  if (!params) return `${method}:${normalizedPath}`;
  const query = new URLSearchParams(
    Object.entries(params).map(([key, value]) => [key, String(value)]),
  ).toString();
  return `${method}:${normalizedPath}${query ? `?${query}` : ''}`;
}

export async function apiRequest<TResponse, TBody = unknown>(
  method: HttpMethod,
  path: string,
  body?: TBody,
  options: RequestOptions = {},
): Promise<ApiResponse<TResponse>> {
  if (
    API_CONFIG.enableMocks &&
    environment.isMockMode &&
    typeof window !== 'undefined' &&
    typeof navigator !== 'undefined' &&
    'serviceWorker' in navigator
  ) {
    const { initBrowserMocks } = await import('@/mocks');
    await initBrowserMocks();
  }

  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  if (
    /\/(?:undefined|null|NaN|\[object(?:\s|%20)Object\])(?:\/|$|\?)/.test(normalizedPath) ||
    normalizedPath.includes('/api/v1/')
  ) {
    throw new AppApiError({
      code: 'VALIDATION_ERROR',
      statusCode: 400,
      messageKey: 'errors.api.badRequest',
      retryable: false,
    });
  }
  const cleanedParams = cleanParams(options.params);
  const isMutation = method !== 'GET';
  const submissionKey =
    options.submissionKey ?? buildSubmissionKey(method, normalizedPath, cleanedParams);

  if (isMutation && activeSubmissions.has(submissionKey)) {
    throw new AppApiError({
      code: 'DUPLICATE_SUBMISSION',
      statusCode: 409,
      messageKey: 'errors.api.duplicateSubmission',
      retryable: false,
    });
  }

  if (isMutation) {
    activeSubmissions.add(submissionKey);
  }

  const timeoutMs =
    body instanceof FormData
      ? (options.timeoutMs ?? API_CONFIG.uploadTimeoutMs)
      : (options.timeoutMs ?? API_CONFIG.timeoutMs);

  const requestHeaders: Record<string, string> = { ...(options.headers ?? {}) };
  if (
    isMutation &&
    (options.idempotencyKey || options.submissionKey) &&
    !requestHeaders['Idempotency-Key']
  ) {
    const rawKey = options.idempotencyKey ?? options.submissionKey ?? '';
    const asciiKey = encodeURIComponent(rawKey).slice(0, 128);
    if (asciiKey) {
      requestHeaders['Idempotency-Key'] = asciiKey;
    }
  }

  const executeAttempt = (): Promise<AxiosResponse<ApiResponse<TResponse> | TResponse>> =>
    apiClient.request<ApiResponse<TResponse> | TResponse>({
      method,
      url: normalizedPath,
      params: cleanedParams,
      data: body,
      headers: requestHeaders,
      signal: options.signal,
      timeout: timeoutMs,
    });

  const isAuthMutationRoute =
    normalizedPath.includes('/auth/login') ||
    normalizedPath.includes('/auth/staff/login') ||
    normalizedPath.includes('/auth/citizen/password-login') ||
    normalizedPath.includes('/auth/refresh');

  try {
    let response: AxiosResponse<ApiResponse<TResponse> | TResponse>;

    try {
      response = await executeAttempt();
    } catch (attemptError) {
      if (
        axios.isAxiosError(attemptError) &&
        attemptError.response?.status === 401 &&
        !options.skipAuthRefresh &&
        !isAuthMutationRoute &&
        refreshTokenHandler
      ) {
        const refreshed = await runSingleFlightRefresh();
        if (refreshed) {
          response = await executeAttempt();
        } else {
          unauthorizedHandler?.();
          const meta = extractErrorMetadata(attemptError.response.data);
          throw normalizeHttpError(401, meta?.fieldErrors, meta?.messageKey);
        }
      } else {
        if (axios.isAxiosError(attemptError) && attemptError.response?.status === 401) {
          unauthorizedHandler?.();
        }
        throw attemptError;
      }
    }

    if (response.status === 204) {
      return {
        success: true,
        data: undefined as TResponse,
      };
    }

    const payload = response.data;
    if (typeof payload === 'object' && payload !== null && 'success' in payload && 'data' in payload) {
      return payload as ApiResponse<TResponse>;
    }

    return {
      success: true,
      data: payload as TResponse,
    };
  } catch (error) {
    throw normalizeUnknownError(error);
  } finally {
    if (isMutation) {
      activeSubmissions.delete(submissionKey);
    }
  }
}
