import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { GPDPBrandLoader } from '@/components/common/GPDPBrandLoader';
import { ROUTES } from '@/config/routes.config';
import { useAuthStore, usePreferenceStore } from '@/store';
import { getDashboardRoute } from '@/utils/authorization';

/**
 * Root Website Entry Gate (`/`):
 * Ensures no citizen homepage or private module is exposed before authentication.
 * 1) Authenticated users -> restored authorized dashboard (`/citizen/dashboard`, `/sarpanch/dashboard`, etc.)
 * 2) Pending verification -> `/access-pending`
 * 3) First-time visitors (no language selected yet) -> `/language`
 * 4) Returning logged-out visitors -> `/login` using their persisted language
 */
export function EntryGateRedirect() {
  const navigate = useNavigate();
  const status = useAuthStore((state) => state.status);
  const activeRole = useAuthStore((state) => state.activeRole);
  const authInitialized = useAuthStore((state) => state.authInitialized);
  const hasSelectedLanguage = usePreferenceStore((state) => state.hasSelectedLanguage);
  const prefHydrated = usePreferenceStore((state) => state.hydrated);

  useEffect(() => {
    if (!authInitialized || !prefHydrated) return;

    if (status === 'authenticated' && activeRole) {
      navigate(getDashboardRoute(activeRole), { replace: true });
      return;
    }

    if (status === 'pending_verification') {
      navigate(ROUTES.AUTH.ACCESS_PENDING, { replace: true });
      return;
    }

    navigate(hasSelectedLanguage ? ROUTES.AUTH.LOGIN : ROUTES.AUTH.LANGUAGE, { replace: true });
  }, [activeRole, authInitialized, hasSelectedLanguage, navigate, prefHydrated, status]);

  return <GPDPBrandLoader fullScreen />;
}
