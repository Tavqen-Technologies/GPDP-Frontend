'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useLocale } from 'next-intl';
import { type ReactNode, useEffect } from 'react';
import { GPDPBrandLoader } from '@/components/common/GPDPBrandLoader';
import { useAuthStore } from '@/store';
import type { AppLocale } from '@/types';
import { isPermissionActiveInAdminMatrix } from '../data/cross-role-mock-db';
import { getPortalMetaBySlug } from '../role-metadata';
import type { PortalRoleSlug } from '../types';
import { PortalAlertStrip } from './PortalPrimitives';

/**
 * Protects role-scoped routes and validates:
 * 1) Authenticated status
 * 2) Active role matches target portal
 * 3) Admin permission matrix allows read/view access (deny-by-default UI enforcement note)
 */
export function RoleRouteGuard({
  roleSlug,
  children,
}: {
  roleSlug: PortalRoleSlug;
  children: ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname() ?? '';
  const locale = useLocale() as AppLocale;
  const status = useAuthStore((state) => state.status);
  const activeRole = useAuthStore((state) => state.activeRole);
  const meta = getPortalMetaBySlug(roleSlug);

  const isAllowed = status === 'authenticated' && activeRole === meta.role;

  useEffect(() => {
    if (status === 'pending_verification') {
      router.replace(meta.pendingRoute);
      return;
    }

    if (status === 'unauthenticated' || !activeRole) {
      router.replace(`${meta.rootRoute}?reason=session_expired`);
      return;
    }

    if (activeRole !== meta.role) {
      router.replace(meta.accessDeniedRoute);
    }
  }, [activeRole, meta.accessDeniedRoute, meta.pendingRoute, meta.role, meta.rootRoute, router, status]);

  if (!isAllowed) {
    return (
      <GPDPBrandLoader
        fullScreen
        sublabel={locale === 'hi' ? 'लोड हो रहा है...' : 'Loading...'}
      />
    );
  }

  // Enforce dynamic permission toggle from Super Admin Role Matrix
  const requiresNoticeRead = pathname.includes('/notices');
  if (requiresNoticeRead && !isPermissionActiveInAdminMatrix(meta.role, 'notice:read')) {
    return (
      <PortalAlertStrip tone="danger">
        {locale === 'hi'
          ? 'इस मॉड्यूल की अनुमति व्यवस्थापक द्वारा अस्थायी रूप से प्रतिबंधित की गई है।'
          : 'Access to this module is currently restricted by Platform Admin.'}
      </PortalAlertStrip>
    );
  }

  return <>{children}</>;
}
