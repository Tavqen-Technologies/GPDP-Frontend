import { API_CONFIG } from '@/config/api.config';
import { AppApiError, normalizeHttpError, normalizeUnknownError } from './errors';
import type { ApiResponse, HttpMethod, RequestOptions } from './types';

const activeSubmissions = new Set<string>();

type AuthTokenProvider = () => string | null;
type UnauthorizedHandler = () => void;

let authHeaderProvider: AuthTokenProvider | null = null;
let unauthorizedHandler: UnauthorizedHandler | null = null;

/**
 * Registers future authentication hooks without coupling the API client to auth stores.
 */
export function configureApiAuthHooks(hooks: {
  getToken?: AuthTokenProvider;
  onUnauthorized?: UnauthorizedHandler;
}): void {
  authHeaderProvider = hooks.getToken ?? null;
  unauthorizedHandler = hooks.onUnauthorized ?? null;
}

function buildUrl(
  path: string,
  params?: Record<string, string | number | boolean | undefined>,
): string {
  const base = API_CONFIG.baseUrl.replace(/\/+$/, '');
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const url = new URL(`${base}${normalizedPath}`);

  if (params) {
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== '') {
        url.searchParams.set(key, String(value));
      }
    }
  }

  return url.toString();
}

function isIdempotentMethod(method: HttpMethod): boolean {
  return method === 'GET';
}

async function parseErrorBody(
  response: Response,
): Promise<{ fieldErrors?: Record<string, string[]>; messageKey?: string } | undefined> {
  try {
    const contentType = response.headers.get('content-type') ?? '';
    if (!contentType.includes('application/json')) {
      return undefined;
    }
    const payload = (await response.json()) as {
      fieldErrors?: Record<string, string[]>;
      messageKey?: string;
    };
    return {
      fieldErrors: payload.fieldErrors,
      messageKey: typeof payload.messageKey === 'string' ? payload.messageKey : undefined,
    };
  } catch {
    return undefined;
  }
}

export async function apiRequest<TResponse, TBody = unknown>(
  method: HttpMethod,
  path: string,
  body?: TBody,
  options: RequestOptions = {},
): Promise<ApiResponse<TResponse>> {
  const url = buildUrl(path, options.params);
  const isMutation = !isIdempotentMethod(method);
  const submissionKey = options.submissionKey ?? `${method}:${url}`;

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

  const controller = new AbortController();
  let timedOut = false;

  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  const onExternalAbort = () => {
    controller.abort();
  };

  if (options.signal) {
    if (options.signal.aborted) {
      controller.abort();
    } else {
      options.signal.addEventListener('abort', onExternalAbort, { once: true });
    }
  }

  try {
    const headers = new Headers(API_CONFIG.defaultHeaders);

    if (options.headers) {
      for (const [key, value] of Object.entries(options.headers)) {
        headers.set(key, value);
      }
    }

    const token = authHeaderProvider?.();
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }

    let requestBody: BodyInit | undefined;
    if (body instanceof FormData) {
      requestBody = body;
      headers.delete('Content-Type');
    } else if (body !== undefined) {
      headers.set('Content-Type', 'application/json');
      requestBody = JSON.stringify(body);
    }

    const response = await fetch(url, {
      method,
      headers,
      body: requestBody,
      signal: controller.signal,
    });

    if (!response.ok) {
      if (response.status === 401) {
        unauthorizedHandler?.();
      }
      const parsedBody = await parseErrorBody(response);
      throw normalizeHttpError(
        response.status,
        parsedBody?.fieldErrors,
        parsedBody?.messageKey,
      );
    }

    if (response.status === 204) {
      return {
        success: true,
        data: undefined as TResponse,
      };
    }

    const json = (await response.json()) as ApiResponse<TResponse> | TResponse;
    if (typeof json === 'object' && json !== null && 'success' in json && 'data' in json) {
      return json as ApiResponse<TResponse>;
    }

    return {
      success: true,
      data: json as TResponse,
    };
  } catch (error) {
    throw normalizeUnknownError(error, timedOut);
  } finally {
    clearTimeout(timer);
    options.signal?.removeEventListener('abort', onExternalAbort);
    if (isMutation) {
      activeSubmissions.delete(submissionKey);
    }
  }
}
