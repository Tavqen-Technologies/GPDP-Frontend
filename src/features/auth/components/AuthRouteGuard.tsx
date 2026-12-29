import { useLocation, useNavigate } from 'react-router-dom';
import { type ReactNode, useEffect } from 'react';
import { GPDPBrandLoader } from '@/components/common/GPDPBrandLoader';
import { ROUTES } from '@/config/routes.config';
import { useAuthStore, usePreferenceStore } from '@/store';
import type { UserRole } from '@/types';
import { canAccessRoute } from '@/utils/permissions';
import { sanitizeRedirectPath } from '@/utils/routes';

export interface AuthRouteGuardProps {
  requiredRole?: UserRole;
  showLoaderBackground?: boolean;
  children: ReactNode;
}

export function AuthRouteGuard({
  requiredRole,
  showLoaderBackground = true,
  children,
}: AuthRouteGuardProps) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const status = useAuthStore((state) => state.status);
  const authInitialized = useAuthStore((state) => state.authInitialized);
  const activeRole = useAuthStore((state) => state.activeRole);
  const hasSelectedLanguage = usePreferenceStore((state) => state.hasSelectedLanguage);
  const prefHydrated = usePreferenceStore((state) => state.hydrated);

  const isRoleAllowed =
    authInitialized &&
    status === 'authenticated' &&
    Boolean(activeRole) &&
    (!requiredRole || activeRole === requiredRole) &&
    canAccessRoute(activeRole, pathname);

  useEffect(() => {
    if (!authInitialized || !prefHydrated) return;

    if (status === 'pending_verification') {
      navigate(ROUTES.AUTH.ACCESS_PENDING, { replace: true });
      return;
    }

    if (status === 'unauthenticated' || !activeRole) {
      const search = typeof window !== 'undefined' ? window.location.search : '';
      const intended = sanitizeRedirectPath(`${pathname}${search}`, ROUTES.CITIZEN.DASHBOARD);
      const entryRoute = hasSelectedLanguage ? ROUTES.AUTH.LOGIN : ROUTES.AUTH.LANGUAGE;
      const loginHref =
        intended && intended !== ROUTES.HOME
          ? `${entryRoute}?redirect=${encodeURIComponent(intended)}`
          : entryRoute;
      navigate(loginHref, { replace: true });
      return;
    }

    if (!isRoleAllowed) {
      navigate(ROUTES.UNAUTHORIZED, { replace: true });
    }
  }, [
    activeRole,
    authInitialized,
    hasSelectedLanguage,
    isRoleAllowed,
    navigate,
    pathname,
    prefHydrated,
    requiredRole,
    status,
  ]);

  if (!isRoleAllowed) {
    return <GPDPBrandLoader fullScreen showBackground={showLoaderBackground} />;
  }

  return <>{children}</>;
}
