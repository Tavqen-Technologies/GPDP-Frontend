import { useEffect, useRef, type ReactNode } from 'react';
import { environment } from '@/config/environment';
import { authService } from '@/features/auth/services/auth.service';
import { useMocksReady } from '@/mocks/MockProvider';
import { loadPersistedActiveSessionId } from '@/mocks/persistence/identity-persistence';
import { configureApiAuthHooks } from '@/services/api/client';
import { useAuthStore } from '@/store';

/**
 * Configures API client authentication hooks & restores valid persisted mock sessions on browser load.
 * Never stores credentials or tokens in localStorage; uses server-like session validation (/auth/me).
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const mocksReady = useMocksReady();
  const restorationAttemptedRef = useRef(false);

  useEffect(() => {
    configureApiAuthHooks({
      getToken: () => {
        const state = useAuthStore.getState();
        return state.sessionId ?? state.user?.id ?? null;
      },
      getExtraHeaders: () => {
        const state = useAuthStore.getState();
        if (!state.user) return null;
        return {
          'x-mock-user-id': state.user.id,
          ...(state.sessionId ? { 'x-mock-session-id': state.sessionId } : {}),
          ...(state.panchayatId ? { 'X-Panchayat-ID': state.panchayatId } : {}),
        };
      },
      refreshToken: async () => {
        const state = useAuthStore.getState();
        if (state.status !== 'authenticated') return false;
        try {
          const res = await authService.refreshSession();
          state.mockLogin({
            user: res.data.user,
            role: res.data.user.role,
            sessionId: res.data.sessionId,
            expiresAt: res.data.expiresAt,
          });
          return true;
        } catch {
          return false;
        }
      },
      onUnauthorized: () => {
        const state = useAuthStore.getState();
        if (state.status === 'authenticated') {
          state.clearSession();
        }
      },
    });
  }, []);

  useEffect(() => {
    if (!mocksReady || restorationAttemptedRef.current) return;
    restorationAttemptedRef.current = true;

    let cancelled = false;
    const restoreSession = async () => {
      const store = useAuthStore.getState();
      if (store.status === 'authenticated') {
        store.setAuthInitialized(true);
        return;
      }

      if (environment.enableMocks) {
        const persistedSid = await loadPersistedActiveSessionId();
        if (!persistedSid) {
          if (!cancelled) {
            store.setAuthInitialized(true);
          }
          return;
        }

        try {
          const meRes = await authService.me(persistedSid);
          if (!cancelled && meRes.data?.user) {
            store.mockLogin({
              user: meRes.data.user,
              role: meRes.data.user.role,
              sessionId: meRes.data.sessionId ?? persistedSid,
            });
            return;
          }
        } catch {
          // Persisted session expired, revoked, or account deactivated
        }
      }

      if (!cancelled) {
        useAuthStore.getState().setAuthInitialized(true);
      }
    };

    void restoreSession();
    return () => {
      cancelled = true;
    };
  }, [mocksReady]);

  return <>{children}</>;
}
