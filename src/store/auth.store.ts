import { create } from 'zustand';
import { clearUserQueryCache } from '@/lib/query-client';
import { savePersistedActiveSessionId } from '@/mocks/persistence/identity-persistence';
import type { AuthStatus, MockLoginPayload, MockUser, UserRole } from '@/types';

interface AuthState {
  user: MockUser | null;
  activeRole: UserRole | null;
  status: AuthStatus;
  authInitialized: boolean;
  sessionId: string | null;
  panchayatId: string | null;
  expiresAt: string | null;
  setAuthInitialized: (initialized: boolean) => void;
  mockLogin: (payload: MockLoginPayload) => void;
  setPendingVerification: (user: MockUser) => void;
  setActiveRole: (role: UserRole) => void;
  updateUser: (partial: Partial<MockUser>) => void;
  logout: () => void;
  clearSession: () => void;
}

const DEFAULT_AUTH_INITIALIZED =
  typeof process !== 'undefined' &&
  (process.env.NODE_ENV === 'test' || Boolean(process.env.VITEST));

const INITIAL_AUTH_STATE = {
  user: null,
  activeRole: null,
  status: 'unauthenticated' as AuthStatus,
  authInitialized: DEFAULT_AUTH_INITIALIZED,
  sessionId: null,
  panchayatId: null,
  expiresAt: null,
};

/**
 * Client-side authentication session store.
 * Intentionally held in-memory only; never persists passwords or sensitive tokens in localStorage/sessionStorage.
 */
export const useAuthStore = create<AuthState>((set) => ({
  ...INITIAL_AUTH_STATE,
  setAuthInitialized: (authInitialized) => set({ authInitialized }),
  mockLogin: ({ user, role, sessionId, expiresAt }) =>
    set({
      user,
      activeRole: role ?? user.role,
      status: 'authenticated',
      authInitialized: true,
      sessionId: sessionId ?? `sess-${user.id}`,
      panchayatId: user.panchayatId ?? user.villageId ?? 'GP-001',
      expiresAt: expiresAt ?? null,
    }),
  setPendingVerification: (user) =>
    set({
      user,
      activeRole: user.role,
      status: 'pending_verification',
      authInitialized: true,
      sessionId: null,
      panchayatId: user.panchayatId ?? user.villageId ?? 'GP-001',
      expiresAt: null,
    }),
  setActiveRole: (role) => set((state) => (state.user ? { activeRole: role } : state)),
  updateUser: (partial) =>
    set((state) =>
      state.user
        ? {
            user: { ...state.user, ...partial },
          }
        : state,
    ),
  logout: () => {
    clearUserQueryCache();
    void savePersistedActiveSessionId(null);
    set({ ...INITIAL_AUTH_STATE, authInitialized: true });
  },
  clearSession: () => {
    clearUserQueryCache();
    void savePersistedActiveSessionId(null);
    set({ ...INITIAL_AUTH_STATE, authInitialized: true });
  },
}));
