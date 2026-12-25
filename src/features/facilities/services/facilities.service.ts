import { APP_CONFIG } from '@/config/app.config';
import { API_ENDPOINTS } from '@/services/api/endpoints';
import { apiGet } from '@/services/api/request';
import type { PaginatedResponse } from '@/services/api/types';
import type { PublicFacilityItem } from '@/types';

const pCode = () => APP_CONFIG.activeVillage.code;

export const facilitiesService = {
  list: (params: { page?: number; limit?: number; search?: string; category?: string; ward?: string }) =>
    apiGet<PaginatedResponse<PublicFacilityItem>>(API_ENDPOINTS.PUBLIC.FACILITIES(pCode()), {
      params,
    }),
};
