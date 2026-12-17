'use client';

import { Box, HStack, SimpleGrid, Stack, Text } from '@chakra-ui/react';
import { useQuery } from '@tanstack/react-query';
import { Building2, CheckCircle2, Phone } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { BaseCard } from '@/components/cards/base-card';
import { PageHeader } from '@/components/common/page-header';
import { ResponsiveContainer } from '@/components/common/responsive-container';
import { KeyValueList } from '@/components/data-display/key-value-list';
import { ErrorState } from '@/components/feedback/error-state';
import { PageLoader } from '@/components/feedback/page-loader';
import { APP_CONFIG } from '@/config/app.config';
import { ROUTES } from '@/config/routes.config';
import { QUERY_KEYS } from '@/lib/query-keys';
import { useMocksReady } from '@/mocks/MockProvider';
import { API_ENDPOINTS } from '@/services/api/endpoints';
import { apiGet } from '@/services/api/request';
import { ICON_SIZES, ICON_STROKE_WIDTH } from '@/theme';
import type { AppLocale, Village, Ward } from '@/types';
import { formatNumber } from '@/utils/format-number';

export function VillageProfileView() {
  const locale = useLocale() as AppLocale;
  const tCommon = useTranslations('common');
  const tNav = useTranslations('navigation');
  const tVillage = useTranslations('villageProfile');
  const tErrors = useTranslations('errors');

  const mocksReady = useMocksReady();
  const villageQuery = useQuery({
    queryKey: QUERY_KEYS.public.village,
    queryFn: () => apiGet<{ village: Village; wards: Ward[] }>(API_ENDPOINTS.CITIZEN.VILLAGE),
    enabled: mocksReady,
  });

  if (villageQuery.isLoading || !mocksReady) {
    return <PageLoader minHeight="50vh" label={tCommon('loading')} />;
  }

  if (villageQuery.isError || !villageQuery.data?.data) {
    return (
      <ResponsiveContainer>
        <ErrorState
          title={tErrors('genericTitle')}
          description={tErrors('genericDescription')}
          retryLabel={tCommon('retry')}
          onRetry={() => void villageQuery.refetch()}
        />
      </ResponsiveContainer>
    );
  }

  const { village, wards } = villageQuery.data.data;

  return (
    <ResponsiveContainer>
      <Stack gap="5">
        <PageHeader
          title={`${tVillage('title')} — ${village.name[locale]}`}
          description={`${village.block[locale]}, ${village.district[locale]}, ${village.state[locale]}`}
          breadcrumb={[
            { label: tNav('home'), href: ROUTES.CITIZEN.ROOT },
            { label: tVillage('title') },
          ]}
        />

        <BaseCard>
          <SimpleGrid columns={{ base: 2, md: 3, lg: 6 }} gap="3">
            {[
              { label: tVillage('population'), value: formatNumber(village.population) },
              { label: tVillage('families'), value: formatNumber(village.families) },
              { label: tVillage('wards'), value: formatNumber(village.totalWards) },
              { label: tVillage('literacyRate'), value: `${village.literacyRatePercent}%` },
              { label: tVillage('schools'), value: formatNumber(village.schoolsCount) },
              { label: tVillage('anganwadi'), value: formatNumber(village.anganwadiCount) },
            ].map((stat) => (
              <Box key={stat.label} layerStyle="citizenGreenTile" textAlign="center">
                <Text fontSize={{ base: 'lg', md: 'xl' }} fontWeight="bold" color="action.primary">
                  {stat.value}
                </Text>
                <Text textStyle="caption" color="fg.muted" mt="1">
                  {stat.label}
                </Text>
              </Box>
            ))}
          </SimpleGrid>
        </BaseCard>

        <SimpleGrid columns={{ base: 1, lg: 2 }} gap="5">
          <BaseCard>
            <Stack gap="3">
              <HStack gap="2">
                <Building2
                  size={ICON_SIZES.md}
                  strokeWidth={ICON_STROKE_WIDTH}
                  aria-hidden="true"
                />
                <Text as="h2" textStyle="heading4">
                  {tVillage('facilities')}
                </Text>
              </HStack>
              {village.publicFacilities.map((facility, idx) => (
                <HStack key={idx} gap="2" alignItems="flex-start">
                  <CheckCircle2
                    size={ICON_SIZES.sm}
                    strokeWidth={ICON_STROKE_WIDTH}
                    aria-hidden="true"
                  />
                  <Text textStyle="bodySmall">{facility[locale]}</Text>
                </HStack>
              ))}
            </Stack>
          </BaseCard>

          <BaseCard>
            <Stack gap="3">
              <HStack gap="2">
                <Phone size={ICON_SIZES.md} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
                <Text as="h2" textStyle="heading4">
                  {tVillage('officeInfo')}
                </Text>
              </HStack>
              <KeyValueList
                items={[
                  { label: 'LGD Code', value: village.lgdCode },
                  { label: 'Address', value: village.officeAddress[locale] },
                  { label: 'Office Hours', value: village.officeHours },
                  { label: 'Helpline', value: village.helplineNumber },
                  ...APP_CONFIG.emergencyContacts.map((c) => ({
                    label: c.label[locale],
                    value: c.number,
                  })),
                ]}
              />
            </Stack>
          </BaseCard>
        </SimpleGrid>

        <BaseCard>
          <Stack gap="3">
            <Text as="h2" textStyle="heading4">
              {tVillage('wards')} ({wards.length})
            </Text>
            <SimpleGrid columns={{ base: 1, sm: 2, md: 3, lg: 5 }} gap="3">
              {wards.map((ward) => (
                <Stack
                  key={ward.id}
                  p="3"
                  borderRadius="md"
                  bg="bg.muted"
                  borderWidth="1px"
                  borderColor="border.default"
                  gap="1"
                >
                  <Text textStyle="label" fontWeight="bold">
                    {ward.name[locale]}
                  </Text>
                  <Text textStyle="caption" color="fg.muted">
                    {tVillage('population')}: {formatNumber(ward.population)}
                  </Text>
                  <Text textStyle="caption" color="fg.subtle">
                    {ward.panchName}
                  </Text>
                </Stack>
              ))}
            </SimpleGrid>
          </Stack>
        </BaseCard>
      </Stack>
    </ResponsiveContainer>
  );
}
