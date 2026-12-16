'use client';

import { HStack, Stack, Text } from '@chakra-ui/react';
import { ShieldAlert } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { AppAlert } from '@/components/feedback/alert';
import { AuthLayout } from '@/components/layouts';
import { AppButton } from '@/components/ui/button';
import { ROUTES } from '@/config/routes.config';
import { useAuthStore } from '@/store';
import { ICON_SIZES, ICON_STROKE_WIDTH } from '@/theme';
import { getRoleDashboard } from '@/utils/permissions';

export function AuthStatusCard({
  variant,
}: {
  variant: 'unauthorized' | 'access-denied' | 'session-expired';
}) {
  const router = useRouter();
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
          <ShieldAlert size={ICON_SIZES.lg} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
          <Text as="h1" textStyle="heading3">
            {tAuth(titleKey)}
          </Text>
        </HStack>

        <AppAlert status="error" title={tAuth(titleKey)} description={tAuth(descKey)} />

        <HStack gap="2" flexWrap="wrap">
          {variant === 'unauthorized' && activeRole ? (
            <AppButton
              variant="primary"
              onClick={() => router.push(getRoleDashboard(activeRole))}
            >
              {tAuth('proceedToDashboard')}
            </AppButton>
          ) : null}

          <AppButton
            variant={variant === 'unauthorized' && activeRole ? 'outline' : 'primary'}
            onClick={() => {
              if (variant !== 'unauthorized') {
                clearSession();
              }
              router.push(ROUTES.AUTH.LOGIN);
            }}
          >
            {tAuth('backToLogin')}
          </AppButton>

          <AppButton variant="ghost" onClick={() => router.push(ROUTES.HOME)}>
            {tCommon('goHome')}
          </AppButton>
        </HStack>
      </Stack>
    </AuthLayout>
  );
}
