import { Stack, Text } from '@chakra-ui/react';
import { LuClock } from 'react-icons/lu';
import { useNavigate } from 'react-router-dom';
import { AppAlert } from '@/components/feedback/alert';
import { AppButton } from '@/components/ui/button';
import { ROUTES } from '@/config/routes.config';
import { useTranslations } from '@/i18n/I18nContext';
import { useAuthStore } from '@/store';
import { ICON_SIZES, ICON_STROKE_WIDTH } from '@/theme';

export function AccessPendingView() {
  const navigate = useNavigate();
  const tAuth = useTranslations('auth');
  const clearSession = useAuthStore((state) => state.clearSession);

  return (
    <Stack gap="4">
      <Stack alignItems="center" textAlign="center" gap="2">
        <LuClock size={ICON_SIZES.xl} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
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
          navigate(ROUTES.AUTH.LOGIN);
        }}
      >
        {tAuth('backToLogin')}
      </AppButton>
    </Stack>
  );
}
