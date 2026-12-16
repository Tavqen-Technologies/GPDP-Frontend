import { API_ENDPOINTS } from '@/services/api/endpoints';
import { apiPost } from '@/services/api/request';
import type { MockUser } from '@/types';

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

export const authService = {
  sendOtp: (payload: { mobile: string }) =>
    apiPost<SendOtpResponse>(API_ENDPOINTS.AUTH.SEND_OTP, payload, {
      submissionKey: `send-otp:${payload.mobile}`,
    }),

  verifyOtp: (payload: { mobile: string; otp: string }) =>
    apiPost<VerifyOtpResponse>(API_ENDPOINTS.AUTH.VERIFY_OTP, payload, {
      submissionKey: `verify-otp:${payload.mobile}`,
    }),

  completeProfile: (payload: {
    fullName: string;
    wardNumber: string;
    preferredLocale: 'hi' | 'en';
  }) => apiPost<{ user: MockUser }>(API_ENDPOINTS.AUTH.COMPLETE_PROFILE, payload),

  logout: () => apiPost<{ loggedOut: boolean }>(API_ENDPOINTS.AUTH.LOGOUT),
};
