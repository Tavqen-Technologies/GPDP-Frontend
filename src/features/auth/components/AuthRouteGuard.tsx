'use client';

import { usePathname, useRouter } from 'next/navigation';
import { type ReactNode, useEffect } from 'react';
import { PageLoader } from '@/components/feedback/page-loader';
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
  const router = useRouter();
  const pathname = usePathname();
  const status = useAuthStore((state) => state.status);
  const activeRole = useAuthStore((state) => state.activeRole);

  const isRoleAllowed =
    status === 'authenticated' &&
    Boolean(activeRole) &&
    (!requiredRole || activeRole === requiredRole) &&
    canAccessRoute(activeRole, pathname);

  useEffect(() => {
    if (status === 'pending_verification') {
      router.replace(ROUTES.AUTH.ACCESS_PENDING);
      return;
    }

    if (status === 'unauthenticated' || !activeRole) {
      const search = typeof window !== 'undefined' ? window.location.search : '';
      const intended = sanitizeRedirectPath(`${pathname}${search}`, ROUTES.CITIZEN.ROOT);
      const loginHref =
        intended && intended !== ROUTES.HOME
          ? `${ROUTES.AUTH.LOGIN}?redirect=${encodeURIComponent(intended)}`
          : ROUTES.AUTH.LOGIN;
      router.replace(loginHref);
      return;
    }

    if (!isRoleAllowed) {
      router.replace(ROUTES.UNAUTHORIZED);
    }
  }, [activeRole, isRoleAllowed, pathname, requiredRole, router, status]);

  if (!isRoleAllowed) {
    return <PageLoader minHeight="60vh" label="लोड हो रहा है..." />;
  }

  return <>{children}</>;
}
