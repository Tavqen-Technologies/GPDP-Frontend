import { API_ENDPOINTS } from '@/services/api/endpoints';
import { apiGet, apiPost } from '@/services/api/request';
import type {
  ActivationRequest,
  ChangePasswordRequest,
  ForgotPasswordRequest,
  LoginRequest,
  LoginResponse,
  MockUser,
  RegisterRequest,
  ResetPasswordRequest,
  User,
  UserRole,
} from '@/types';

export interface SendOtpResponse {
  sent: boolean;
  maskedMobile: string;
  expiresInSeconds: number;
  isDemoMode: boolean;
}

export interface VerifyOtpResponse {
  user: MockUser;
  isNewUser: boolean;
  sessionId?: string;
  expiresAt?: string;
  redirectTo?: string;
}

export interface VerifyInvitationResponse {
  status: 'APPROVED' | 'PENDING' | 'DENIED';
  invitation: {
    code: string;
    role: UserRole;
    fullName: string;
    designation: string;
  };
  user: MockUser | null;
}

export const authService = {
  login: (payload: LoginRequest) =>
    apiPost<LoginResponse>(API_ENDPOINTS.AUTH.LOGIN, payload, {
      submissionKey: `auth-login:${payload.identifier.trim().toLowerCase()}`,
    }),

  loginOfficial: (payload: LoginRequest) =>
    apiPost<LoginResponse>(API_ENDPOINTS.AUTH.STAFF_LOGIN, payload, {
      submissionKey: `auth-staff-login:${payload.identifier.trim().toLowerCase()}`,
    }),

  loginCitizenWithPassword: (payload: { identifier: string; password: string; rememberMe?: boolean }) =>
    apiPost<LoginResponse>(API_ENDPOINTS.AUTH.CITIZEN_PASSWORD_LOGIN, payload, {
      submissionKey: `auth-cit-pwd:${payload.identifier.trim().toLowerCase()}`,
    }),

  refreshSession: () =>
    apiPost<{ user: User; sessionId: string; expiresAt: string; redirectTo: string }>(
      API_ENDPOINTS.AUTH.REFRESH,
      undefined,
      { skipAuthRefresh: true },
    ),

  register: (payload: RegisterRequest) =>
    apiPost<{
      user: User;
      redirectTo: string;
      sessionId: string;
      expiresAt: string;
      requiresVerification: boolean;
    }>(API_ENDPOINTS.AUTH.REGISTER, payload),

  verifyRegistrationPhone: (payload: { mobile: string; otp: string }) =>
    apiPost<{ phoneVerified: boolean }>(API_ENDPOINTS.AUTH.REGISTER_VERIFY_PHONE, payload),

  verifyRegistrationEmail: (payload: { email: string; otp: string }) =>
    apiPost<{ emailVerified: boolean }>(API_ENDPOINTS.AUTH.REGISTER_VERIFY_EMAIL, payload),

  activateAccount: (payload: ActivationRequest) =>
    apiPost<LoginResponse>(API_ENDPOINTS.AUTH.ACTIVATE, payload),

  forgotPassword: (payload: ForgotPasswordRequest) =>
    apiPost<{ sent: boolean; maskedMobile: string; loginId?: string; expiresInSeconds: number }>(
      API_ENDPOINTS.AUTH.FORGOT_PASSWORD,
      payload,
    ),

  resetPassword: (payload: ResetPasswordRequest) =>
    apiPost<{ reset: boolean; loginId: string }>(API_ENDPOINTS.AUTH.RESET_PASSWORD, payload),

  changePassword: (payload: ChangePasswordRequest) =>
    apiPost<{ changed: boolean }>(API_ENDPOINTS.AUTH.CHANGE_PASSWORD, payload),

  changeLoginEmail: (payload: { newEmail: string; currentPassword: string }) =>
    apiPost<{ changed: boolean; email: string; user: User }>(API_ENDPOINTS.AUTH.CHANGE_EMAIL, payload),

  me: (sessionIdOverride?: string) =>
    apiGet<{ user: MockUser; sessionId?: string }>(API_ENDPOINTS.AUTH.ME, {
      ...(sessionIdOverride
        ? { headers: { 'x-mock-session-id': sessionIdOverride }, skipAuthRefresh: true }
        : { skipAuthRefresh: true }),
    }),

  getCurrentMembership: () =>
    apiGet<{
      memberships: Array<{
        panchayatId: string;
        panchayatCode: string;
        panchayatName: string;
        role: UserRole;
        wardScope: 'ALL' | 'LISTED';
        wardIds: string[];
        permissions: string[];
        status: string;
      }>;
    }>(API_ENDPOINTS.ME.MEMBERSHIPS),

  logout: () => apiPost<{ loggedOut: boolean }>(API_ENDPOINTS.AUTH.LOGOUT),

  sendOtp: (payload: { mobile: string; flow?: 'CITIZEN' | 'BUSINESS' }) => {
    const flow = payload.flow ?? 'CITIZEN';
    return apiPost<SendOtpResponse>(
      API_ENDPOINTS.AUTH.SEND_OTP,
      { ...payload, flow },
      { submissionKey: `send-otp:${flow}:${payload.mobile}` },
    );
  },

  verifyOtp: (payload: { mobile: string; otp: string; flow?: 'CITIZEN' | 'BUSINESS' }) => {
    const flow = payload.flow ?? 'CITIZEN';
    return apiPost<VerifyOtpResponse>(
      API_ENDPOINTS.AUTH.VERIFY_OTP,
      { ...payload, flow },
      { submissionKey: `verify-otp:${flow}:${payload.mobile}` },
    );
  },

  completeProfile: (payload: {
    fullName: string;
    wardNumber: string;
    preferredLocale: 'hi' | 'en';
  }) => apiPost<{ user: MockUser }>(API_ENDPOINTS.AUTH.COMPLETE_PROFILE, payload),

  verifyInvitation: (payload: { code: string }) =>
    apiPost<VerifyInvitationResponse>(API_ENDPOINTS.AUTH.VERIFY_INVITATION, payload),

  adminLogin: (payload: { adminId: string; passcode: string }) =>
    apiPost<{ user: MockUser; redirectTo?: string; sessionId?: string; expiresAt?: string }>(
      API_ENDPOINTS.AUTH.ADMIN_LOGIN,
      payload,
    ),
};
