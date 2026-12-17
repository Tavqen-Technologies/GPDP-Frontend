import { HttpResponse } from 'msw';
import type { PaginatedResponse, PaginationMeta } from '@/services/api/types';

/**
 * Matches both relative `/api/...` calls and `apiBaseUrl` (`.../api/v1/...`) calls cleanly.
 */
export function apiPattern(path: string): RegExp {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  const escaped = normalized
    .replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    .replace(/:([a-zA-Z0-9_]+)/g, '([^/]+)');
  return new RegExp(`/api(?:/v1)?${escaped}(?:\\?.*)?$`, 'i');
}

export function getRouteParam(
  params: Record<string, string | readonly string[] | undefined>,
  name: string,
  positionalIndex = 0,
): string {
  const value = params[name] ?? params[String(positionalIndex)];
  return Array.isArray(value) ? String(value[0] ?? '') : String(value ?? '');
}

export function getParamId(
  params: Record<string, string | readonly string[] | undefined>,
  name = 'id',
  positionalIndex = 0,
): string {
  return getRouteParam(params, name, positionalIndex);
}

export function jsonOk<T>(data: T, status = 200, message?: string) {
  return HttpResponse.json(
    {
      success: true,
      data,
      ...(message ? { message } : {}),
    },
    { status },
  );
}

export function jsonError(
  status: number,
  code: string,
  messageKey: string,
  fieldErrors?: Record<string, string[]>,
) {
  return HttpResponse.json(
    {
      success: false,
      code,
      messageKey,
      ...(fieldErrors ? { fieldErrors } : {}),
    },
    { status },
  );
}

export function emptyPaginatedResponse<T>(limit = 10): PaginatedResponse<T> {
  return {
    items: [],
    pagination: {
      page: 1,
      limit,
      totalItems: 0,
      totalPages: 1,
      hasNextPage: false,
      hasPreviousPage: false,
    },
  };
}

export function applyListQuery<T extends object>(
  sourceItems: readonly T[],
  requestUrl: string,
  options: {
    getSearchText?: (item: T) => string;
    filterPredicate?: (item: T, searchParams: URLSearchParams) => boolean;
    getSortValue?: (item: T, sortBy: string) => string | number;
  } = {},
): PaginatedResponse<T> {
  const url = new URL(requestUrl);
  const params = url.searchParams;
  const search = (params.get('search') ?? '').trim().toLowerCase();
  const sortBy = params.get('sortBy') ?? '';
  const sortOrder = params.get('sortOrder') === 'desc' ? 'desc' : 'asc';
  const rawPage = Number(params.get('page') ?? 1);
  const rawLimit = Number(params.get('limit') ?? 10);
  const page = Number.isFinite(rawPage) && rawPage > 0 ? Math.floor(rawPage) : 1;
  const limit =
    Number.isFinite(rawLimit) && rawLimit > 0 && rawLimit <= 50 ? Math.floor(rawLimit) : 10;

  let filtered = [...sourceItems];

  if (options.filterPredicate) {
    filtered = filtered.filter((item) => options.filterPredicate!(item, params));
  }

  if (search && options.getSearchText) {
    filtered = filtered.filter((item) =>
      options.getSearchText!(item).toLowerCase().includes(search),
    );
  }

  if (sortBy && options.getSortValue) {
    filtered.sort((a, b) => {
      const valA = options.getSortValue!(a, sortBy);
      const valB = options.getSortValue!(b, sortBy);
      const cmp =
        typeof valA === 'number' && typeof valB === 'number'
          ? valA - valB
          : String(valA).localeCompare(String(valB));
      return sortOrder === 'desc' ? -cmp : cmp;
    });
  }

  const totalItems = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / limit));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * limit;
  const paginatedItems = filtered.slice(start, start + limit);

  const pagination: PaginationMeta = {
    page: safePage,
    limit,
    totalItems,
    totalPages,
    hasNextPage: safePage < totalPages,
    hasPreviousPage: safePage > 1,
  };

  return {
    items: paginatedItems,
    pagination,
  };
}
