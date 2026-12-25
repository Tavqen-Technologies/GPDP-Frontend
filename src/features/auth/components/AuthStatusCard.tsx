import { HStack, Stack, Text } from '@chakra-ui/react';
import { LuShieldAlert } from 'react-icons/lu';
import { useNavigate } from 'react-router-dom';
import { useTranslations } from '@/i18n/I18nContext';
import { AppAlert } from '@/components/feedback/alert';
import { AuthLayout } from '@/components/layouts';
import { AppButton } from '@/components/ui/button';
import { ROUTES } from '@/config/routes.config';
import { useAuthStore } from '@/store';
import { ICON_SIZES, ICON_STROKE_WIDTH } from '@/theme';
import { ROLE_DASHBOARD_MAP } from '@/utils/authorization';

export function AuthStatusCard({
  variant,
}: {
  variant: 'unauthorized' | 'access-denied' | 'session-expired';
}) {
  const navigate = useNavigate();
  const tAuth = useTranslations('auth');
  const tCommon = useTranslations('common');
  const activeRole = useAuthStore((state) => state.activeRole);
  const clearSession = useAuthStore((state) => state.clearSession);

  const titleKey =
    variant === 'unauthorized'
      ? 'unauthorizedTitle'
      : variant === 'access-denied'
        ? 'accessDenied'
        : 'sessionExpired';

  const descKey =
    variant === 'unauthorized'
      ? 'unauthorizedDescription'
      : variant === 'access-denied'
        ? 'accessDeniedDesc'
        : 'sessionExpiredDesc';

  return (
    <AuthLayout>
      <Stack gap="4">
        <HStack gap="2.5">
          <LuShieldAlert size={ICON_SIZES.lg} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
          <Text as="h1" textStyle="heading3">
            {tAuth(titleKey)}
          </Text>
        </HStack>

        <AppAlert status="error" title={tAuth(titleKey)} description={tAuth(descKey)} />

        <HStack gap="2" flexWrap="wrap">
          {variant === 'unauthorized' && activeRole ? (
            <AppButton variant="primary" onClick={() => navigate(ROLE_DASHBOARD_MAP[activeRole])}>
              {tAuth('proceedToDashboard')}
            </AppButton>
          ) : null}

          <AppButton
            variant={variant === 'unauthorized' && activeRole ? 'outline' : 'primary'}
            onClick={() => {
              if (variant !== 'unauthorized') {
                clearSession();
              }
              navigate(ROUTES.AUTH.LOGIN);
            }}
          >
            {tAuth('backToLogin')}
          </AppButton>

          <AppButton variant="ghost" onClick={() => navigate(ROUTES.HOME)}>
            {tCommon('goHome')}
          </AppButton>
        </HStack>
      </Stack>
    </AuthLayout>
  );
}
