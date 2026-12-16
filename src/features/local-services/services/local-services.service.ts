import { API_ENDPOINTS } from '@/services/api/endpoints';
import { apiGet } from '@/services/api/request';
import type { PaginatedResponse } from '@/services/api/types';
import type { LocalService } from '@/types';

export const localServicesService = {
  list: (params: {
    page?: number;
    limit?: number;
    search?: string;
    category?: string;
    ward?: string;
    availableOnly?: boolean;
  }) =>
    apiGet<PaginatedResponse<LocalService>>(API_ENDPOINTS.SERVICES.LIST, {
      params,
    }),

  getDetail: (id: string) => apiGet<LocalService>(API_ENDPOINTS.SERVICES.DETAIL(id)),
};
