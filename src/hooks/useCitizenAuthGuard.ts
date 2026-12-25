import { useNavigate } from 'react-router-dom';
import { useLocale } from '@/i18n/I18nContext';
import { useCallback, useState } from 'react';
import { ROUTES } from '@/config/routes.config';
import type { CitizenLoginModalProps } from '@/features/auth/components/CitizenLoginModal';
import { useAuthStore } from '@/store';
import type { AppLocale } from '@/types';
import { sanitizeRedirectPath } from '@/utils/routes';

/**
 * Reusable guard hook for protected Citizen actions on public pages.
 * Opens CitizenLoginModal when unauthenticated and resumes the intended route after login.
 */
export function useCitizenAuthGuard() {
  const navigate = useNavigate();
  const locale = useLocale() as AppLocale;
  const status = useAuthStore((state) => state.status);
  const user = useAuthStore((state) => state.user);
  const isAuthenticated = status === 'authenticated' && Boolean(user);

  const [pendingTarget, setPendingTarget] = useState<string | null>(null);
  const [contextMessage, setContextMessage] = useState<string | undefined>(undefined);

  const requireAuth = useCallback(
    (targetHref: string, featureLabel?: string): boolean => {
      const safeTarget = sanitizeRedirectPath(targetHref, ROUTES.CITIZEN.ROOT);
      if (isAuthenticated) {
        navigate(safeTarget);
        return true;
      }

      setPendingTarget(safeTarget);
      if (featureLabel) {
        setContextMessage(
          locale === 'hi'
            ? `"${featureLabel}" खोलने के लिए कृपया नागरिक लॉगिन करें।`
            : `Please sign in to access "${featureLabel}".`,
        );
      } else {
        setContextMessage(undefined);
      }
      return false;
    },
    [isAuthenticated, locale, navigate],
  );

  const modalProps: CitizenLoginModalProps = {
    isOpen: pendingTarget !== null,
    onClose: () => {
      setPendingTarget(null);
      setContextMessage(undefined);
    },
    onAuthenticated: () => {
      const target = pendingTarget;
      setPendingTarget(null);
      setContextMessage(undefined);
      if (target) {
        navigate(target);
      }
    },
    contextMessage,
    redirectTarget: pendingTarget ?? undefined,
  };

  return {
    isAuthenticated,
    requireAuth,
    modalProps,
  };
}
