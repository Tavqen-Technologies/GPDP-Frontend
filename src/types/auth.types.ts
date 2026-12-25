import type { AppLocale } from './common.types';
import type { UserRole } from './role.types';
import type { MockUser, User } from './user.types';

export type AuthStatus = 'unauthenticated' | 'authenticated' | 'pending_verification';

export interface AuthSession {
  user: MockUser | null;
  activeRole: UserRole | null;
  status: AuthStatus;
  sessionId?: string | null;
  panchayatId?: string | null;
  expiresAt?: string | null;
}

export interface MockLoginPayload {
  user: MockUser | User;
  role?: UserRole;
  sessionId?: string;
  expiresAt?: string;
}

export interface LoginRequest {
  identifier: string; // Login ID, email, or registered mobile
  password?: string;
  otp?: string;
  loginMode?: 'OFFICIAL' | 'CITIZEN' | 'BUSINESS' | 'ADMIN';
  rememberMe?: boolean;
}

export interface LoginResponse {
  user: User;
  redirectTo: string;
  sessionId: string;
  expiresAt: string;
  requiresOtp?: boolean;
  mustChangePassword?: boolean;
}

export interface RegisterRequest {
  registrationType: 'CITIZEN' | 'BUSINESS_OWNER';
  fullName: string;
  mobile: string;
  email?: string;
  otp: string;
  emailOtp?: string;
  state: string;
  district: string;
  block: string;
  panchayatId: string;
  village: string;
  wardNumber?: string;
  address: string;
  consentAccepted: boolean;
  preferredLocale?: AppLocale;
  // Business self-registration fields
  businessName?: string;
  businessCategory?: string;
  password?: string;
  confirmPassword?: string;
}

export interface ActivationRequest {
  loginId: string;
  activationToken?: string;
  otp: string;
  newPassword: string;
  confirmPassword: string;
}

export interface ForgotPasswordRequest {
  identifier: string;
}

export interface ResetPasswordRequest {
  identifier: string;
  otp: string;
  newPassword: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}
