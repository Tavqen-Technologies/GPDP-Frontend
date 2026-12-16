'use client';

import { Stack, Text } from '@chakra-ui/react';
import { Clock } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { AppAlert } from '@/components/feedback/alert';
import { AppButton } from '@/components/ui/button';
import { ROUTES } from '@/config/routes.config';
import { useAuthStore } from '@/store';
import { ICON_SIZES, ICON_STROKE_WIDTH } from '@/theme';

export default function AccessPendingPage() {
  const router = useRouter();
  const tAuth = useTranslations('auth');
  const clearSession = useAuthStore((state) => state.clearSession);

  return (
    <Stack gap="4">
      <Stack alignItems="center" textAlign="center" gap="2">
        <Clock size={ICON_SIZES.xl} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
        <Text as="h1" textStyle="heading3">
          {tAuth('officialLogin')}
        </Text>
      </Stack>

      <AppAlert
        status="warning"
        title={tAuth('accessPending')}
        description={tAuth('accessPendingDesc')}
      />

      <AppButton
        variant="outline"
        fullWidth
        onClick={() => {
          clearSession();
          router.push(ROUTES.AUTH.LOGIN);
        }}
      >
        {tAuth('backToLogin')}
      </AppButton>
    </Stack>
  );
}
