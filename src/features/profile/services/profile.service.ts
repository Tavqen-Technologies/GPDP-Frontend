import { API_ENDPOINTS } from '@/services/api/endpoints';
import { apiGet, apiPatch } from '@/services/api/request';
import type { AppLocale, MockUser } from '@/types';

export const profileService = {
  getProfile: (userId?: string) =>
    apiGet<MockUser>(API_ENDPOINTS.PROFILE.GET, {
      headers: userId ? { 'x-mock-user-id': userId } : undefined,
    }),

  updateProfile: (
    payload: { fullName: string; wardNumber: string; preferredLocale: AppLocale },
    userId?: string,
  ) =>
    apiPatch<MockUser>(API_ENDPOINTS.PROFILE.UPDATE, payload, {
      headers: userId ? { 'x-mock-user-id': userId } : undefined,
    }),
};
