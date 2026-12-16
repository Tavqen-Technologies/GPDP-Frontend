import { create } from 'zustand';
import { clearUserQueryCache } from '@/lib/query-client';
import type { AuthStatus, MockLoginPayload, MockUser, UserRole } from '@/types';

interface AuthState {
  user: MockUser | null;
  activeRole: UserRole | null;
  status: AuthStatus;
  mockLogin: (payload: MockLoginPayload) => void;
  setPendingVerification: (user: MockUser) => void;
  setActiveRole: (role: UserRole) => void;
  logout: () => void;
  clearSession: () => void;
}

const INITIAL_AUTH_STATE = {
  user: null,
  activeRole: null,
  status: 'unauthenticated' as AuthStatus,
};

/**
 * Client-side mock authentication state.
 * Never persists credentials, OTPs, or tokens to localStorage/sessionStorage.
 */
export const useAuthStore = create<AuthState>((set) => ({
  ...INITIAL_AUTH_STATE,
  mockLogin: ({ user, role }) =>
    set({
      user,
      activeRole: role ?? user.role,
      status: 'authenticated',
    }),
  setPendingVerification: (user) =>
    set({
      user,
      activeRole: user.role,
      status: 'pending_verification',
    }),
  setActiveRole: (role) => set((state) => (state.user ? { activeRole: role } : state)),
  logout: () => {
    clearUserQueryCache();
    set({ ...INITIAL_AUTH_STATE });
  },
  clearSession: () => {
    clearUserQueryCache();
    set({ ...INITIAL_AUTH_STATE });
  },
}));
