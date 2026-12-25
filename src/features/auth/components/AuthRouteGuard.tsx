import { useLocation, useNavigate } from 'react-router-dom';
import { type ReactNode, useEffect } from 'react';
import { GPDPBrandLoader } from '@/components/common/GPDPBrandLoader';
import { ROUTES } from '@/config/routes.config';
import { useAuthStore } from '@/store';
import type { UserRole } from '@/types';
import { canAccessRoute } from '@/utils/permissions';
import { sanitizeRedirectPath } from '@/utils/routes';

export interface AuthRouteGuardProps {
  requiredRole?: UserRole;
  children: ReactNode;
}

export function AuthRouteGuard({ requiredRole, children }: AuthRouteGuardProps) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const status = useAuthStore((state) => state.status);
  const authInitialized = useAuthStore((state) => state.authInitialized);
  const activeRole = useAuthStore((state) => state.activeRole);

  const isRoleAllowed =
    authInitialized &&
    status === 'authenticated' &&
    Boolean(activeRole) &&
    (!requiredRole || activeRole === requiredRole) &&
    canAccessRoute(activeRole, pathname);

  useEffect(() => {
    if (!authInitialized) return;

    if (status === 'pending_verification') {
      navigate(ROUTES.AUTH.ACCESS_PENDING, { replace: true });
      return;
    }

    if (status === 'unauthenticated' || !activeRole) {
      const search = typeof window !== 'undefined' ? window.location.search : '';
      const intended = sanitizeRedirectPath(`${pathname}${search}`, ROUTES.CITIZEN.ROOT);
      const loginHref =
        intended && intended !== ROUTES.HOME
          ? `${ROUTES.AUTH.LOGIN}?redirect=${encodeURIComponent(intended)}`
          : ROUTES.AUTH.LOGIN;
      navigate(loginHref, { replace: true });
      return;
    }

    if (!isRoleAllowed) {
      navigate(ROUTES.UNAUTHORIZED, { replace: true });
    }
  }, [activeRole, authInitialized, isRoleAllowed, pathname, requiredRole, navigate, status]);

  if (!isRoleAllowed) {
    return <GPDPBrandLoader fullScreen />;
  }

  return <>{children}</>;
}
