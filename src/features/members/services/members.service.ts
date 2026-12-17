import { API_ENDPOINTS } from '@/services/api/endpoints';
import { apiGet } from '@/services/api/request';
import type { PaginatedResponse } from '@/services/api/types';
import type { PanchayatMember } from '@/types';

export const membersService = {
  list: (params: {
    page?: number;
    limit?: number;
    search?: string;
    role?: string;
    ward?: string;
  }) => apiGet<PaginatedResponse<PanchayatMember>>(API_ENDPOINTS.CITIZEN.MEMBERS, { params }),

  getDetail: (id: string) => apiGet<PanchayatMember>(API_ENDPOINTS.CITIZEN.MEMBER_DETAIL(id)),
};
