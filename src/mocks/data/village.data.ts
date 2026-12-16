import type { MockUser } from '@/types';
import { USER_ROLES } from '@/types';
import { DEFAULT_VILLAGE } from '@/config/app.config';

export const SYNTHETIC_VILLAGE_PROFILE = {
  ...DEFAULT_VILLAGE,
  panchayatCode: 'LGD-000001',
  totalWards: 12,
  approximateHouseholds: 640,
} as const;

/**
 * Synthetic non-PII sample user fixture for frontend-only mock verification.
 */
export const SYNTHETIC_MOCK_CITIZEN: MockUser = {
  id: 'usr-demo-citizen-001',
  fullName: 'रामेश्वर प्रसाद (डेमो)',
  role: USER_ROLES.CITIZEN,
  villageId: DEFAULT_VILLAGE.id,
  wardNumber: '04',
  preferredLocale: 'hi',
  isProfileComplete: true,
  maskedMobile: '******4321',
};
