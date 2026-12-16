'use client';

import { Stack, Text } from '@chakra-ui/react';
import { Briefcase, ShieldCheck, User, UserCheck } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { ActionCard } from '@/components/cards/action-card';
import { ResponsiveGrid } from '@/components/common/responsive-grid';
import { ROUTES } from '@/config/routes.config';
import { ICON_SIZES, ICON_STROKE_WIDTH } from '@/theme';
import { DevRoleSelector } from './DevRoleSelector';
import { MobileOtpFlow } from './MobileOtpFlow';

export function LoginExperience({
  initialFlow = 'SELECT',
}: {
  initialFlow?: 'SELECT' | 'CITIZEN' | 'BUSINESS';
}) {
  const router = useRouter();
  const tAuth = useTranslations('auth');
  const [selectedFlow, setSelectedFlow] = useState<'SELECT' | 'CITIZEN' | 'BUSINESS'>(
    initialFlow,
  );

  if (selectedFlow === 'CITIZEN' || selectedFlow === 'BUSINESS') {
    return (
      <Stack gap="4">
        <MobileOtpFlow
          flow={selectedFlow}
          onBackToSelection={() => setSelectedFlow('SELECT')}
        />
        <DevRoleSelector />
      </Stack>
    );
  }

  return (
    <Stack gap="5">
      <Stack gap="1">
        <Text as="h2" textStyle="heading3">
          {tAuth('loginTitle')}
        </Text>
        <Text textStyle="bodySmall" color="fg.muted">
          {tAuth('selectLoginType')}
        </Text>
      </Stack>

      <ResponsiveGrid preset="twoColumn" gap="3">
        <ActionCard
          icon={<User size={ICON_SIZES.md} strokeWidth={ICON_STROKE_WIDTH} />}
          title={tAuth('citizenLogin')}
          description={tAuth('citizenLoginDesc')}
          primaryAction={{
            label: tAuth('citizenLogin'),
            onClick: () => setSelectedFlow('CITIZEN'),
          }}
        />
        <ActionCard
          icon={<UserCheck size={ICON_SIZES.md} strokeWidth={ICON_STROKE_WIDTH} />}
          title={tAuth('officialLogin')}
          description={tAuth('officialLoginDesc')}
          primaryAction={{
            label: tAuth('officialLogin'),
            onClick: () => router.push(ROUTES.AUTH.INVITATION),
          }}
        />
        <ActionCard
          icon={<Briefcase size={ICON_SIZES.md} strokeWidth={ICON_STROKE_WIDTH} />}
          title={tAuth('businessLogin')}
          description={tAuth('businessLoginDesc')}
          primaryAction={{
            label: tAuth('businessLogin'),
            onClick: () => setSelectedFlow('BUSINESS'),
          }}
        />
        <ActionCard
          icon={<ShieldCheck size={ICON_SIZES.md} strokeWidth={ICON_STROKE_WIDTH} />}
          title={tAuth('adminLogin')}
          description={tAuth('adminLoginDesc')}
          primaryAction={{
            label: tAuth('adminLogin'),
            onClick: () => router.push(ROUTES.AUTH.ADMIN_LOGIN),
          }}
        />
      </ResponsiveGrid>

      <Text textStyle="caption" color="fg.subtle">
        {tAuth('backendAuthDisclaimer')}
      </Text>

      <DevRoleSelector />
    </Stack>
  );
}
