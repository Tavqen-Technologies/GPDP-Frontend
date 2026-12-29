import type { AppLocale, LocalizedText } from './common.types';
import type { Permission } from './permission.types';
import type { UserRole } from './role.types';

export type AccountStatus =
  | 'PENDING_ACTIVATION'
  | 'PENDING_VERIFICATION'
  | 'ACTIVE'
  | 'INACTIVE'
  | 'SUSPENDED'
  | 'REJECTED'
  | 'ARCHIVED';

export interface Panchayat {
  id: string;
  code: string;
  slug: string;
  shortName: string;
  name: LocalizedText;
  block: LocalizedText;
  district: LocalizedText;
  state: LocalizedText;
  totalWards: number;
  status: 'ACTIVE' | 'INACTIVE';
  createdAt: string;
}

export interface UserSummary {
  id: string;
  fullName: string;
  role: UserRole;
  villageId: string;
  wardNumber?: string;
  preferredLocale: AppLocale;
  isProfileComplete: boolean;
  avatarUrl?: string | null;
}

/**
 * Canonical client-facing User representation.
 * Never includes passwords or password hashes.
 */
export interface User extends UserSummary {
  loginId: string;
  userId?: string;
  email: string | null;
  mobile: string;
  phone?: string;
  maskedMobile: string;
  panchayatId: string;
  panchayatCode?: string;
  panchayatName?: string;
  district?: string;
  state?: string;
  villageName: string;
  wardIds?: string[];
  wardScope?: 'ALL' | 'LISTED';
  designation?: string;
  address?: string;
  officialEmail?: string | null;
  officeHours?: string;
  gender?: 'MALE' | 'FEMALE' | 'OTHER';
  dob?: string;
  guardianName?: string;
  occupation?: string;
  version?: number;
  status: AccountStatus;
  createdBy: string | null;
  createdByName?: string;
  permissions: readonly Permission[];
  isVerified: boolean;
  mustChangePassword: boolean;
  activationToken?: string;
  replacedByUserId?: string;
  replacesUserId?: string;
  lastLoginAt?: string;
  lastLogin?: string | null;
  createdAt: string;
  updatedAt: string;
}

/**
 * Legacy-compatible alias consumed across existing portal features.
 */
export interface MockUser extends UserSummary {
  maskedMobile: string;
  loginId?: string;
  userId?: string;
  email?: string | null;
  mobile?: string;
  phone?: string;
  panchayatId?: string;
  panchayatCode?: string;
  panchayatName?: string;
  district?: string;
  state?: string;
  villageName?: string;
  wardIds?: string[];
  wardScope?: 'ALL' | 'LISTED';
  designation?: string;
  address?: string;
  officialEmail?: string | null;
  officeHours?: string;
  gender?: 'MALE' | 'FEMALE' | 'OTHER';
  dob?: string;
  guardianName?: string;
  occupation?: string;
  version?: number;
  status?: AccountStatus;
  createdBy?: string | null;
  createdByName?: string;
  permissions?: readonly Permission[];
  isVerified?: boolean;
  mustChangePassword?: boolean;
  lastLoginAt?: string;
  lastLogin?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateUserRequest {
  fullName: string;
  mobile: string;
  email?: string | null;
  role: UserRole;
  panchayatId?: string;
  panchayatCode?: string;
  panchayatName?: string;
  village?: string;
  wardNumber?: string;
  wardIds?: string[];
  wardScope?: 'ALL' | 'LISTED';
  designation?: string;
  initialPassword?: string;
  confirmPassword?: string;
  status?: Extract<AccountStatus, 'ACTIVE' | 'INACTIVE' | 'PENDING_ACTIVATION'>;
  activationMethod?: 'OTP_AND_PASSWORD' | 'INVITATION_LINK';
  replaceUserId?: string;
}

export interface UpdateUserRequest {
  fullName?: string;
  mobile?: string;
  email?: string | null;
  wardNumber?: string;
  wardIds?: string[];
  wardScope?: 'ALL' | 'LISTED';
  designation?: string;
  assignedWorkNote?: string;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  actorId: string;
  actorName: string;
  actorLoginId: string;
  actorRole: UserRole;
  panchayatId: string;
  targetUserId?: string;
  targetLoginId?: string;
  action: string;
  module: string;
  details: string;
  result: 'SUCCESS' | 'DENIED' | 'FAILED';
}

export interface BusinessVerificationItem {
  id: string;
  userId: string;
  loginId: string;
  businessName: string;
  ownerName: string;
  category: string;
  wardNumber: string;
  mobileMasked: string;
  panchayatId: string;
  villageName: string;
  address: string;
  status: 'PENDING_VERIFICATION' | 'APPROVED' | 'REJECTED';
  rejectionReason?: string;
  submittedAt: string;
  reviewedAt?: string;
  reviewedBy?: string;
}
