import { APP_CONFIG } from '@/config/app.config';
import { API_ENDPOINTS } from '@/services/api/endpoints';
import { apiGet } from '@/services/api/request';
import type { PaginatedResponse } from '@/services/api/types';
import type { PublicDocumentItem } from '@/types';

const pCode = () => APP_CONFIG.activeVillage.code;

export const documentLibraryService = {
  list: (params: { page?: number; limit?: number; search?: string; category?: string }) =>
    apiGet<PaginatedResponse<PublicDocumentItem>>(API_ENDPOINTS.PUBLIC.DOCUMENTS(pCode()), {
      params,
    }),
};
