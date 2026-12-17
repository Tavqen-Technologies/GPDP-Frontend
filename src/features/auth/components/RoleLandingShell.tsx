'use client';

import { Badge, HStack, Stack, Text } from '@chakra-ui/react';
import { Clock } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { BaseCard } from '@/components/cards/base-card';
import { PageHeader } from '@/components/common/page-header';
import { ResponsiveContainer } from '@/components/common/responsive-container';
import { ResponsiveGrid } from '@/components/common/responsive-grid';
import { AppAlert } from '@/components/feedback/alert';
import { APP_CONFIG } from '@/config/app.config';
import { ROLES_CONFIG } from '@/config/roles.config';
import { useAuthStore } from '@/store';
import { ICON_SIZES, ICON_STROKE_WIDTH } from '@/theme';
import type { AppLocale, UserRole } from '@/types';
import { getAllowedNavigation } from '@/utils/permissions';

export interface RoleLandingShellProps {
  role: UserRole;
}

export function RoleLandingShell({ role }: RoleLandingShellProps) {
  const locale = useLocale() as AppLocale;
  const t = useTranslations();
  const tAuth = useTranslations('auth');
  const tCommon = useTranslations('common');
  const user = useAuthStore((state) => state.user);

  const roleDef = ROLES_CONFIG[role];
  const pendingItems = getAllowedNavigation(role).filter((item) => item.isUpcoming);
  const village = APP_CONFIG.activeVillage;

  return (
    <ResponsiveContainer>
      <Stack gap="5">
        <PageHeader
          title={`${roleDef.displayName[locale]} — ${village.name[locale]}`}
          description={user ? `${user.fullName} (${user.maskedMobile})` : undefined}
        />

        <AppAlert
          status="info"
          title={tCommon('demoBadge')}
          description={tAuth('roleWorkspaceNotice')}
        />

        <Stack gap="3">
          <Text as="h2" textStyle="heading4">
            {tAuth('pendingModulesTitle')}
          </Text>
          <ResponsiveGrid preset="cards" gap="4">
            {pendingItems.map((item) => (
              <BaseCard key={item.id}>
                <Stack gap="2">
                  <HStack justifyContent="space-between" gap="2">
                    <Text textStyle="label" fontWeight="semibold">
                      {t(item.labelKey)}
                    </Text>
                    <Badge colorPalette="gray" variant="subtle" size="sm">
                      <HStack gap="1">
                        <Clock
                          size={ICON_SIZES.sm}
                          strokeWidth={ICON_STROKE_WIDTH}
                          aria-hidden="true"
                        />
                        <span>{tCommon('upcoming')}</span>
                      </HStack>
                    </Badge>
                  </HStack>
                  <Text textStyle="caption" color="fg.muted">
                    {item.href}
                  </Text>
                </Stack>
              </BaseCard>
            ))}
          </ResponsiveGrid>
        </Stack>
      </Stack>
    </ResponsiveContainer>
  );
}
