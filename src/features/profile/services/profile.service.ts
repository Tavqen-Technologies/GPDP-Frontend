import { API_ENDPOINTS } from '@/services/api/endpoints';
import { apiGet, apiPatch } from '@/services/api/request';
import type { AppLocale, MockUser } from '@/types';

export interface UpdateCitizenProfilePayload {
  fullName: string;
  wardNumber: string;
  preferredLocale: AppLocale;
  gender?: 'MALE' | 'FEMALE' | 'OTHER';
  dob?: string;
  guardianName?: string;
  address?: string;
  occupation?: string;
  villageName?: string;
  avatarUrl?: string | null;
  expectedVersion?: number;
}

export const profileService = {
  getProfile: (userId?: string) =>
    apiGet<MockUser>(API_ENDPOINTS.ME.PROFILE, {
      headers: userId ? { 'x-mock-user-id': userId } : undefined,
    }),

  updateProfile: (payload: UpdateCitizenProfilePayload, userId?: string) =>
    apiPatch<MockUser>(API_ENDPOINTS.ME.PROFILE_UPDATE, payload, {
      headers: userId ? { 'x-mock-user-id': userId } : undefined,
    }),
};
