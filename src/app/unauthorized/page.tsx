'use client';

import { HStack, Stack, Text } from '@chakra-ui/react';
import { ShieldAlert } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { AppAlert } from '@/components/feedback/alert';
import { AuthLayout } from '@/components/layouts';
import { AppButton } from '@/components/ui/button';
import { ROUTES } from '@/config/routes.config';
import { ICON_SIZES, ICON_STROKE_WIDTH } from '@/theme';

export default function UnauthorizedPage() {
  const router = useRouter();
  const tAuth = useTranslations('auth');
  const tCommon = useTranslations('common');

  return (
    <AuthLayout>
      <Stack gap="4">
        <HStack gap="2.5">
          <ShieldAlert size={ICON_SIZES.lg} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
          <Text as="h1" textStyle="heading3">
            {tAuth('unauthorizedTitle')}
          </Text>
        </HStack>
        <AppAlert
          status="error"
          title={tAuth('unauthorizedTitle')}
          description={tAuth('unauthorizedDescription')}
        />
        <HStack gap="2" flexWrap="wrap">
          <AppButton variant="primary" onClick={() => router.push(ROUTES.AUTH.LOGIN)}>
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
