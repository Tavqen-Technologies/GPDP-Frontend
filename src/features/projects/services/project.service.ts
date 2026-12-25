import { API_ENDPOINTS } from '@/services/api/endpoints';
import { apiGet } from '@/services/api/request';
import type { PaginatedResponse } from '@/services/api/types';
import type { DevelopmentProject } from '@/types';

export const projectService = {
  list: (params: {
    page?: number;
    limit?: number;
    search?: string;
    status?: string;
    category?: string;
    ward?: string;
    financialYear?: string;
    village?: string;
  }) =>
    apiGet<PaginatedResponse<DevelopmentProject>>(API_ENDPOINTS.PROJECTS.LIST, {
      params,
    }),

  getDetail: (id: string) => apiGet<DevelopmentProject>(API_ENDPOINTS.PROJECTS.DETAIL(id)),
};
