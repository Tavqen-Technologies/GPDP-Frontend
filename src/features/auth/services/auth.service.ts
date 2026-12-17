import { API_ENDPOINTS } from '@/services/api/endpoints';
import { apiPost } from '@/services/api/request';
import type { MockUser, UserRole } from '@/types';

export interface SendOtpResponse {
  sent: boolean;
  maskedMobile: string;
  expiresInSeconds: number;
  isDemoMode: boolean;
}

export interface VerifyOtpResponse {
  user: MockUser;
  isNewUser: boolean;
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
    apiPost<{ user: MockUser }>(API_ENDPOINTS.AUTH.ADMIN_LOGIN, payload),

  logout: () => apiPost<{ loggedOut: boolean }>(API_ENDPOINTS.AUTH.LOGOUT),
};
