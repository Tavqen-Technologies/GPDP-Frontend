import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useLocale } from '@/i18n/I18nContext';
import { type ReactNode, useEffect } from 'react';
import { GPDPBrandLoader } from '@/components/common/GPDPBrandLoader';
import { ROUTES } from '@/config/routes.config';
import { useAuthStore, usePreferenceStore } from '@/store';
import type { AppLocale } from '@/types';
import { isPermissionActiveInAdminMatrix } from '../data/cross-role-mock-db';
import { getPortalMetaBySlug } from '../role-metadata';
import type { PortalRoleSlug } from '../types';
import { PortalAlertStrip } from './PortalPrimitives';

/**
 * Protects role-scoped routes and validates:
 * 1) authInitialized + Authenticated status (otherwise redirects cleanly to /language or /login)
 * 2) Active role matches target portal (otherwise redirects to /unauthorized)
 * 3) Admin permission matrix allows module access
 */
export function RoleRouteGuard({
  roleSlug,
  children,
}: {
  roleSlug: PortalRoleSlug;
  children?: ReactNode;
}) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const locale = useLocale() as AppLocale;
  const status = useAuthStore((state) => state.status);
  const authInitialized = useAuthStore((state) => state.authInitialized);
  const activeRole = useAuthStore((state) => state.activeRole);
  const hasSelectedLanguage = usePreferenceStore((state) => state.hasSelectedLanguage);
  const prefHydrated = usePreferenceStore((state) => state.hydrated);
  const meta = getPortalMetaBySlug(roleSlug);

  const isAllowed = authInitialized && status === 'authenticated' && activeRole === meta.role;

  useEffect(() => {
    if (!authInitialized || !prefHydrated) return;

    if (status === 'pending_verification') {
      navigate(meta.pendingRoute, { replace: true });
      return;
    }

    if (status === 'unauthenticated' || !activeRole) {
      navigate(hasSelectedLanguage ? ROUTES.AUTH.LOGIN : ROUTES.AUTH.LANGUAGE, { replace: true });
      return;
    }

    if (activeRole !== meta.role) {
      navigate(ROUTES.UNAUTHORIZED, { replace: true });
    }
  }, [
    activeRole,
    authInitialized,
    hasSelectedLanguage,
    meta.pendingRoute,
    meta.role,
    navigate,
    prefHydrated,
    status,
  ]);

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

  return <>{children ?? <Outlet />}</>;
}
