'use client';

import { HStack, Stack, Text } from '@chakra-ui/react';
import { useState } from 'react';
import { BaseCard } from '@/components/cards/base-card';
import { ResponsiveContainer } from '@/components/common/responsive-container';
import {
  AuthLayout,
  CitizenLayout,
  OfficialDashboardLayout,
  type OfficialDashboardRole,
  SuperAdminLayout,
} from '@/components/layouts';
import { AppButton } from '@/components/ui/button';
import { USER_ROLES } from '@/types';

type PreviewMode = 'auth' | 'citizen' | 'official' | 'admin';

const OFFICIAL_ROLES: readonly OfficialDashboardRole[] = [
  USER_ROLES.SARPANCH,
  USER_ROLES.UP_SARPANCH,
  USER_ROLES.SACHIV,
  USER_ROLES.SAHAYAK_SACHIV,
  USER_ROLES.PANCH,
  USER_ROLES.KOTWAR,
  USER_ROLES.MATE,
  USER_ROLES.GRS,
  USER_ROLES.BUSINESS_OWNER,
];

export function LayoutPreview() {
  const [mode, setMode] = useState<PreviewMode>('citizen');
  const [officialRole, setOfficialRole] = useState<OfficialDashboardRole>(USER_ROLES.SARPANCH);

  const switcherBar = (
    <BaseCard>
      <Stack gap="3">
        <Text textStyle="heading4">Development Layout Preview (Phase 01 / Module 06)</Text>
        <HStack gap="2" flexWrap="wrap">
          {(['auth', 'citizen', 'official', 'admin'] as const).map((item) => (
            <AppButton
              key={item}
              size="sm"
              variant={mode === item ? 'primary' : 'outline'}
              onClick={() => setMode(item)}
            >
              {item.toUpperCase()}
            </AppButton>
          ))}
        </HStack>
        {mode === 'official' ? (
          <HStack gap="1.5" flexWrap="wrap">
            {OFFICIAL_ROLES.map((r) => (
              <AppButton
                key={r}
                size="sm"
                variant={officialRole === r ? 'secondary' : 'ghost'}
                onClick={() => setOfficialRole(r)}
              >
                {r}
              </AppButton>
            ))}
          </HStack>
        ) : null}
      </Stack>
    </BaseCard>
  );

  if (mode === 'auth') {
    return (
      <AuthLayout
        title="डिजिटल ग्राम पंचायत — लॉगिन पूर्वावलोकन"
        subtitle="Authentication Layout Preview"
      >
        <Stack gap="4">
          {switcherBar}
          <Text textStyle="bodyMedium">
            Clean centered authentication surface with language switcher, GPDP branding, and
            accessibility support.
          </Text>
        </Stack>
      </AuthLayout>
    );
  }

  if (mode === 'official') {
    return (
      <OfficialDashboardLayout role={officialRole} unreadNotifications={3}>
        <Stack gap="4">
          {switcherBar}
          <BaseCard>
            <Text textStyle="bodyMedium">
              Official workspace shell preview for role: {officialRole}
            </Text>
          </BaseCard>
        </Stack>
      </OfficialDashboardLayout>
    );
  }

  if (mode === 'admin') {
    return (
      <SuperAdminLayout unreadNotifications={5}>
        <Stack gap="4">
          {switcherBar}
          <BaseCard>
            <Text textStyle="bodyMedium">
              TAVQEN Technologies Super Admin shell preview with 10 configuration-driven sections.
            </Text>
          </BaseCard>
        </Stack>
      </SuperAdminLayout>
    );
  }

  return (
    <CitizenLayout unreadNotifications={2}>
      <ResponsiveContainer>
        <Stack gap="4">
          {switcherBar}
          <BaseCard>
            <Text textStyle="bodyMedium">
              Citizen layout shell preview with top utility bar, main nav, footer, and mobile
              drawer.
            </Text>
          </BaseCard>
        </Stack>
      </ResponsiveContainer>
    </CitizenLayout>
  );
}
