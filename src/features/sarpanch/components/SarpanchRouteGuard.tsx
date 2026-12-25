import { Outlet, useNavigate } from 'react-router-dom';
import { type ReactNode, useEffect } from 'react';
import { GPDPBrandLoader } from '@/components/common/GPDPBrandLoader';
import { ROUTES } from '@/config/routes.config';
import { useAuthStore, usePreferenceStore } from '@/store';
import { USER_ROLES } from '@/types';

/**
 * Protects all authenticated /sarpanch/* dashboard routes.
 * Waits for auth session & preference initialization, redirects unauthenticated users
 * through language selection -> /login and wrong-role users to /unauthorized (403).
 */
export function SarpanchRouteGuard({ children }: { children?: ReactNode }) {
  const navigate = useNavigate();
  const status = useAuthStore((state) => state.status);
  const authInitialized = useAuthStore((state) => state.authInitialized);
  const activeRole = useAuthStore((state) => state.activeRole);
  const hasSelectedLanguage = usePreferenceStore((state) => state.hasSelectedLanguage);
  const prefHydrated = usePreferenceStore((state) => state.hydrated);

  const isAllowed =
    authInitialized && status === 'authenticated' && activeRole === USER_ROLES.SARPANCH;

  useEffect(() => {
    if (!authInitialized || !prefHydrated) return;

    if (status === 'pending_verification') {
      navigate(ROUTES.SARPANCH.PENDING_VERIFICATION, { replace: true });
      return;
    }

    if (status === 'unauthenticated' || !activeRole) {
      navigate(hasSelectedLanguage ? ROUTES.AUTH.LOGIN : ROUTES.AUTH.LANGUAGE, { replace: true });
      return;
    }

    if (activeRole !== USER_ROLES.SARPANCH) {
      navigate(ROUTES.UNAUTHORIZED, { replace: true });
    }
  }, [activeRole, authInitialized, hasSelectedLanguage, navigate, prefHydrated, status]);

  if (!isAllowed) {
    return <GPDPBrandLoader fullScreen />;
  }

  return <>{children ?? <Outlet />}</>;
}
