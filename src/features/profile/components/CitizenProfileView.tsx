'use client';

import { Flex, HStack, Stack, Text } from '@chakra-ui/react';
import { Edit, Settings } from 'lucide-react';
import { AppLinkButton } from '@/components/ui/button';
import { useLocale, useTranslations } from 'next-intl';
import { BaseCard } from '@/components/cards/base-card';
import { PageHero } from '@/components/common/PageHero';
import { ResponsiveContainer } from '@/components/common/responsive-container';
import { KeyValueList } from '@/components/data-display/key-value-list';
import { APP_CONFIG } from '@/config/app.config';
import { ROUTES } from '@/config/routes.config';
import { useAuthStore } from '@/store';
import { ICON_SIZES, ICON_STROKE_WIDTH } from '@/theme';
import type { AppLocale } from '@/types';

export function CitizenProfileView() {
  const locale = useLocale() as AppLocale;
  const tCommon = useTranslations('common');
  const tNav = useTranslations('navigation');
  const tAuth = useTranslations('auth');
  const tProfile = useTranslations('profile');
  const tAcc = useTranslations('accessibility');

  const user = useAuthStore((state) => state.user);
  const village = APP_CONFIG.activeVillage;
  const initials = (user?.fullName || 'GP').trim().slice(0, 2);

  return (
    <ResponsiveContainer>
      <Stack gap="5">
        <PageHero
          compact
          title={tProfile('title')}
          subtitle={`${village.name[locale]} • ${tCommon('ward')} ${user?.wardNumber ?? '01'}`}
          iconKey="profile"
          gradient="linear-gradient(120deg, #E4F3FF, #E8ECFF, #F1E8FF)"
          breadcrumb={[
            { label: tNav('home'), href: ROUTES.CITIZEN.ROOT },
            { label: tProfile('title') },
          ]}
          actions={
            <HStack gap="2" flexWrap="wrap">
              <AppLinkButton
                href={ROUTES.CITIZEN.PROFILE_EDIT}
                size="sm"
                variant="primary"
                startIcon={<Edit size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} />}
              >
                {tProfile('editProfile')}
              </AppLinkButton>
              <AppLinkButton
                href={ROUTES.CITIZEN.PREFERENCES}
                size="sm"
                variant="outline"
                startIcon={<Settings size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} />}
              >
                {tNav('preferences')}
              </AppLinkButton>
            </HStack>
          }
        />

        <BaseCard>
          <Stack gap="4">
            <HStack gap="4">
              <Flex
                w="16"
                h="16"
                borderRadius="full"
                bg="citizen.pastelGreenBg"
                color="citizen.pastelGreenFg"
                fontSize="xl"
                fontWeight="bold"
                alignItems="center"
                justifyContent="center"
              >
                {initials}
              </Flex>
              <Stack gap="0.5">
                <Text as="h2" textStyle="heading3">
                  {user?.fullName ?? '-'}
                </Text>
                <Text textStyle="bodySmall" color="fg.muted">
                  {user?.maskedMobile ?? '******0000'}
                </Text>
              </Stack>
            </HStack>

            <KeyValueList
              items={[
                { label: tAuth('fullNameLabel'), value: user?.fullName ?? '-' },
                { label: tAuth('mobileLabel'), value: user?.maskedMobile ?? '-' },
                { label: tAuth('gramPanchayatLabel'), value: village.name[locale] },
                {
                  label: locale === 'hi' ? 'जिला / राज्य' : 'District / State',
                  value: `${village.district[locale]}, ${village.state[locale]}`,
                },
                {
                  label: tAuth('wardLabel'),
                  value: `${tCommon('ward')} ${user?.wardNumber ?? '01'}`,
                },
                {
                  label: tProfile('language'),
                  value: user?.preferredLocale === 'en' ? tAcc('english') : tAcc('hindi'),
                },
              ]}
            />
          </Stack>
        </BaseCard>
      </Stack>
    </ResponsiveContainer>
  );
}
