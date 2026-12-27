import type { FilterParams, PaginationParams, SortParams } from '@/types';

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  meta?: Record<string, unknown>;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface PaginatedResponse<T> {
  items: T[];
  pagination: PaginationMeta;
}

export type { FilterParams, PaginationParams, SortParams };

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export type ApiErrorCode =
  | 'BAD_REQUEST'
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'METHOD_NOT_ALLOWED'
  | 'CONFLICT'
  | 'PAYLOAD_TOO_LARGE'
  | 'VALIDATION_ERROR'
  | 'RATE_LIMITED'
  | 'INTERNAL_SERVER_ERROR'
  | 'SERVICE_UNAVAILABLE'
  | 'NETWORK_ERROR'
  | 'TIMEOUT_ERROR'
  | 'REQUEST_CANCELLED'
  | 'DUPLICATE_SUBMISSION'
  | 'BACKEND_MODULE_PENDING'
  | 'UPLOAD_FAILED'
  | 'UNKNOWN_ERROR';

export interface ApiError {
  code: ApiErrorCode;
  statusCode: number;
  messageKey: string;
  retryable: boolean;
  fieldErrors?: Record<string, string[]>;
}

export interface RequestOptions {
  params?: Record<string, string | number | boolean | undefined>;
  headers?: Record<string, string>;
  signal?: AbortSignal;
  timeoutMs?: number;
  submissionKey?: string;
  idempotencyKey?: string;
  skipAuthRefresh?: boolean;
}
