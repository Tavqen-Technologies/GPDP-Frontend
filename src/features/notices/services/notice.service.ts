import { API_ENDPOINTS } from '@/services/api/endpoints';
import { apiGet, apiPost } from '@/services/api/request';
import type { PaginatedResponse } from '@/services/api/types';
import type { Notice } from '@/types';

export const noticeService = {
  list: (
    params: {
      page?: number;
      limit?: number;
      search?: string;
      category?: string;
      savedOnly?: boolean;
      fromDate?: string;
    },
    userId?: string,
  ) =>
    apiGet<PaginatedResponse<Notice>>(API_ENDPOINTS.NOTICES.LIST, {
      params,
      headers: userId ? { 'x-mock-user-id': userId } : undefined,
    }),

  getDetail: (id: string, userId?: string) =>
    apiGet<Notice>(API_ENDPOINTS.NOTICES.DETAIL(id), {
      headers: userId ? { 'x-mock-user-id': userId } : undefined,
    }),

  toggleSave: (id: string, userId?: string) =>
    apiPost<{ id: string; isSavedByCitizen: boolean }>(
      API_ENDPOINTS.NOTICES.TOGGLE_SAVE(id),
      undefined,
      { headers: userId ? { 'x-mock-user-id': userId } : undefined },
    ),
};
