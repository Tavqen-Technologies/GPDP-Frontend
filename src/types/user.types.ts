import type { AppLocale } from './common.types';
import type { UserRole } from './role.types';

export interface UserSummary {
  id: string;
  fullName: string;
  role: UserRole;
  villageId: string;
  wardNumber?: string;
  preferredLocale: AppLocale;
  isProfileComplete: boolean;
}

export interface MockUser extends UserSummary {
  maskedMobile: string;
}
