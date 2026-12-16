import { apiRequest } from './client';
import type { ApiResponse, RequestOptions } from './types';

export function apiGet<TResponse>(
  path: string,
  options?: RequestOptions,
): Promise<ApiResponse<TResponse>> {
  return apiRequest<TResponse>('GET', path, undefined, options);
}

export function apiPost<TResponse, TBody = unknown>(
  path: string,
  body?: TBody,
  options?: RequestOptions,
): Promise<ApiResponse<TResponse>> {
  return apiRequest<TResponse, TBody>('POST', path, body, options);
}

export function apiPut<TResponse, TBody = unknown>(
  path: string,
  body?: TBody,
  options?: RequestOptions,
): Promise<ApiResponse<TResponse>> {
  return apiRequest<TResponse, TBody>('PUT', path, body, options);
}

export function apiPatch<TResponse, TBody = unknown>(
  path: string,
  body?: TBody,
  options?: RequestOptions,
): Promise<ApiResponse<TResponse>> {
  return apiRequest<TResponse, TBody>('PATCH', path, body, options);
}

export function apiDelete<TResponse>(
  path: string,
  options?: RequestOptions,
): Promise<ApiResponse<TResponse>> {
  return apiRequest<TResponse>('DELETE', path, undefined, options);
}

export function apiUpload<TResponse>(
  path: string,
  formData: FormData,
  options?: RequestOptions,
): Promise<ApiResponse<TResponse>> {
  return apiRequest<TResponse, FormData>('POST', path, formData, options);
}
