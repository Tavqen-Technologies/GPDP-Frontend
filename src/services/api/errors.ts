import axios from 'axios';
import { logSafeError } from '@/lib/errors';
import type { ApiError, ApiErrorCode } from './types';

export class AppApiError extends Error implements ApiError {
  public readonly code: ApiErrorCode;
  public readonly statusCode: number;
  public readonly messageKey: string;
  public readonly retryable: boolean;
  public readonly fieldErrors?: Record<string, string[]>;

  constructor(error: ApiError) {
    super(error.messageKey);
    this.name = 'AppApiError';
    this.code = error.code;
    this.statusCode = error.statusCode;
    this.messageKey = error.messageKey;
    this.retryable = error.retryable;
    this.fieldErrors = error.fieldErrors;
  }
}

const HTTP_ERROR_MAP: Record<
  number,
  { code: ApiErrorCode; messageKey: string; retryable: boolean }
> = {
  400: { code: 'BAD_REQUEST', messageKey: 'errors.api.badRequest', retryable: false },
  401: { code: 'UNAUTHORIZED', messageKey: 'errors.api.unauthorized', retryable: false },
  403: { code: 'FORBIDDEN', messageKey: 'errors.api.forbidden', retryable: false },
  404: { code: 'NOT_FOUND', messageKey: 'errors.api.notFound', retryable: false },
  405: { code: 'METHOD_NOT_ALLOWED', messageKey: 'errors.api.methodNotAllowed', retryable: false },
  409: { code: 'CONFLICT', messageKey: 'errors.api.conflict', retryable: false },
  413: { code: 'PAYLOAD_TOO_LARGE', messageKey: 'errors.api.payloadTooLarge', retryable: false },
  422: { code: 'VALIDATION_ERROR', messageKey: 'errors.api.validation', retryable: false },
  429: { code: 'RATE_LIMITED', messageKey: 'errors.api.rateLimited', retryable: true },
  500: {
    code: 'INTERNAL_SERVER_ERROR',
    messageKey: 'errors.api.serverError',
    retryable: false,
  },
  503: {
    code: 'SERVICE_UNAVAILABLE',
    messageKey: 'errors.api.serviceUnavailable',
    retryable: true,
  },
};

const SAFE_MESSAGE_KEY_PATTERN = /^(?:auth|errors|validation|users)\.[a-zA-Z0-9_.]+$/;

export function extractErrorMetadata(
  payload: unknown,
): { fieldErrors?: Record<string, string[]>; messageKey?: string } | undefined {
  if (typeof payload !== 'object' || payload === null) {
    return undefined;
  }
  const obj = payload as { fieldErrors?: Record<string, string[]>; messageKey?: unknown };
  return {
    fieldErrors: obj.fieldErrors,
    messageKey: typeof obj.messageKey === 'string' ? obj.messageKey : undefined,
  };
}

export function normalizeHttpError(
  statusCode: number,
  fieldErrors?: Record<string, string[]>,
  customMessageKey?: string,
): AppApiError {
  const mapped = HTTP_ERROR_MAP[statusCode] ?? {
    code: statusCode >= 500 ? 'INTERNAL_SERVER_ERROR' : 'UNKNOWN_ERROR',
    messageKey: statusCode >= 500 ? 'errors.api.serverError' : 'errors.genericDescription',
    retryable: false,
  };

  const resolvedMessageKey =
    customMessageKey && SAFE_MESSAGE_KEY_PATTERN.test(customMessageKey)
      ? customMessageKey
      : mapped.messageKey;

  return new AppApiError({
    code: mapped.code,
    statusCode,
    messageKey: resolvedMessageKey,
    retryable: mapped.retryable,
    fieldErrors,
  });
}

export function normalizeUnknownError(error: unknown, isTimeout = false): AppApiError {
  if (error instanceof AppApiError) {
    return error;
  }

  if (isTimeout) {
    return new AppApiError({
      code: 'TIMEOUT_ERROR',
      statusCode: 408,
      messageKey: 'errors.api.timeout',
      retryable: true,
    });
  }

  if (axios.isAxiosError(error)) {
    if (error.response) {
      const meta = extractErrorMetadata(error.response.data);
      return normalizeHttpError(error.response.status, meta?.fieldErrors, meta?.messageKey);
    }

    if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') {
      return new AppApiError({
        code: 'TIMEOUT_ERROR',
        statusCode: 408,
        messageKey: 'errors.api.timeout',
        retryable: true,
      });
    }

    if (axios.isCancel(error) || error.code === 'ERR_CANCELED') {
      return new AppApiError({
        code: 'REQUEST_CANCELLED',
        statusCode: 499,
        messageKey: 'errors.api.cancelled',
        retryable: false,
      });
    }

    logSafeError('NetworkError', error);
    return new AppApiError({
      code: 'NETWORK_ERROR',
      statusCode: 0,
      messageKey: 'errors.api.network',
      retryable: true,
    });
  }

  if (error instanceof DOMException && error.name === 'AbortError') {
    return new AppApiError({
      code: 'REQUEST_CANCELLED',
      statusCode: 499,
      messageKey: 'errors.api.cancelled',
      retryable: false,
    });
  }

  if (error instanceof TypeError) {
    logSafeError('NetworkError', error);
    return new AppApiError({
      code: 'NETWORK_ERROR',
      statusCode: 0,
      messageKey: 'errors.api.network',
      retryable: true,
    });
  }

  logSafeError('UnexpectedApiError', error);
  return new AppApiError({
    code: 'UNKNOWN_ERROR',
    statusCode: 0,
    messageKey: 'errors.genericDescription',
    retryable: false,
  });
}
