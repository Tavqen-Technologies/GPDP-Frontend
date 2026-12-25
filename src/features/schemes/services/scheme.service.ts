import { API_ENDPOINTS } from '@/services/api/endpoints';
import { apiGet } from '@/services/api/request';
import type { PaginatedResponse } from '@/services/api/types';
import type { Scheme } from '@/types';

export const schemeService = {
  list: (params: {
    page?: number;
    limit?: number;
    search?: string;
    category?: string;
    level?: string;
    status?: string;
    hasDeadline?: boolean;
  }) =>
    apiGet<PaginatedResponse<Scheme>>(API_ENDPOINTS.SCHEMES.LIST, {
      params,
    }),

  getDetail: (id: string) => apiGet<Scheme>(API_ENDPOINTS.SCHEMES.DETAIL(id)),
};
