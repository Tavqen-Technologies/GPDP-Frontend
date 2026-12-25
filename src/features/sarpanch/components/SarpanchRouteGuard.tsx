import { Outlet, useNavigate } from 'react-router-dom';
import { type ReactNode, useEffect } from 'react';
import { GPDPBrandLoader } from '@/components/common/GPDPBrandLoader';
import { ROUTES } from '@/config/routes.config';
import { useAuthStore } from '@/store';
import { USER_ROLES } from '@/types';

/**
 * Protects all authenticated /sarpanch/* dashboard routes.
 * Waits for auth session initialization, redirects unauthenticated users to /login
 * and wrong-role users to /unauthorized (403).
 */
export function SarpanchRouteGuard({ children }: { children?: ReactNode }) {
  const navigate = useNavigate();
  const status = useAuthStore((state) => state.status);
  const authInitialized = useAuthStore((state) => state.authInitialized);
  const activeRole = useAuthStore((state) => state.activeRole);

  const isAllowed =
    authInitialized && status === 'authenticated' && activeRole === USER_ROLES.SARPANCH;

  useEffect(() => {
    if (!authInitialized) return;

    if (status === 'pending_verification') {
      navigate(ROUTES.SARPANCH.PENDING_VERIFICATION, { replace: true });
      return;
    }

    if (status === 'unauthenticated' || !activeRole) {
      navigate(ROUTES.AUTH.LOGIN, { replace: true });
      return;
    }

    if (activeRole !== USER_ROLES.SARPANCH) {
      navigate(ROUTES.UNAUTHORIZED, { replace: true });
    }
  }, [activeRole, authInitialized, navigate, status]);

  if (!isAllowed) {
    return <GPDPBrandLoader fullScreen />;
  }

  return <>{children ?? <Outlet />}</>;
}
