import { useNavigate } from 'react-router-dom';
import { useMocksReady } from '@/mocks/MockProvider';
import { useAuthStore } from '@/store';
import { API_ENDPOINTS } from '@/services/api/endpoints';
import { apiPost } from '@/services/api/request';
import { getRoleDashboard } from '@/utils/permissions';
import { ROUTES } from '@/config/routes.config';
import type { User } from '@/types';

export function useAuthQueryReady() {
  const mocksReady = useMocksReady();
  const authInitialized = useAuthStore((state) => state.authInitialized);
  const status = useAuthStore((state) => state.status);
  const user = useAuthStore((state) => state.user);
  const activeRole = useAuthStore((state) => state.activeRole);
  const isAuthenticated = status === 'authenticated' && Boolean(user?.id);

  return {
    mocksReady,
    authInitialized,
    isAuthenticated,
    isPublicReady: mocksReady && authInitialized,
    isProtectedReady: mocksReady && authInitialized && isAuthenticated,
    user,
    activeRole,
  };
}

export function useAuth() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user) as User | null;
  const activeRole = useAuthStore((state) => state.activeRole);
  const status = useAuthStore((state) => state.status);
  const sessionId = useAuthStore((state) => state.sessionId);
  const panchayatId = useAuthStore((state) => state.panchayatId);
  const expiresAt = useAuthStore((state) => state.expiresAt);
  const mockLogin = useAuthStore((state) => state.mockLogin);
  const clearSession = useAuthStore((state) => state.clearSession);

  const isAuthenticated = status === 'authenticated' && user !== null;
  const dashboardRoute = getRoleDashboard(activeRole);

  const logout = async (redirectTo = ROUTES.AUTH.LOGIN) => {
    try {
      await apiPost<{ loggedOut: boolean }>(API_ENDPOINTS.AUTH.LOGOUT);
    } catch {
      // Clear local session regardless of network errors
    } finally {
      clearSession();
      navigate(redirectTo, { replace: true });
    }
  };

  return {
    user,
    activeRole,
    status,
    sessionId,
    panchayatId,
    expiresAt,
    isAuthenticated,
    dashboardRoute,
    loginWithSession: mockLogin,
    logout,
    clearSession,
  };
}
