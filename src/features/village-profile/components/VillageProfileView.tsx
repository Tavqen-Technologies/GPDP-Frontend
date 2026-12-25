import { Box, HStack, SimpleGrid, Stack, Text } from '@chakra-ui/react';
import { useQuery } from '@tanstack/react-query';
import { LuBuilding2, LuCircleCheck, LuPhone } from 'react-icons/lu';
import { useLocale, useTranslations } from '@/i18n/I18nContext';
import { BaseCard } from '@/components/cards/base-card';
import { PageHero } from '@/components/common/PageHero';
import { VillageLandscapeIllustration } from '@/components/common/ModuleIllustrations';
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
        <PageHero
          title={
            locale === 'hi'
              ? `हमारा गाँव ${APP_CONFIG.activeVillage.name.hi}`
              : `Our Village ${APP_CONFIG.activeVillage.name.en}`
          }
          subtitle={`${village.name[locale]} • ${village.block[locale]}, ${village.district[locale]}, ${village.state[locale]}`}
          iconKey="villageProfile"
          gradient="linear-gradient(120deg, #EBF2F9, #FDFBF7, #FFF5EB)"
          illustration={<VillageLandscapeIllustration />}
          breadcrumb={[
            { label: tNav('home'), href: ROUTES.CITIZEN.ROOT },
            { label: tVillage('title') },
          ]}
        />

        <SimpleGrid columns={{ base: 2, md: 3, lg: 6 }} gap="3">
          {[
            { label: tVillage('population'), value: formatNumber(village.population), bg: '#EBF2F9', color: '#0F3D6E' },
            { label: tVillage('families'), value: formatNumber(village.families), bg: '#ECF7EA', color: '#138808' },
            { label: tVillage('wards'), value: formatNumber(village.totalWards), bg: '#FFF5EB', color: '#E65100' },
            { label: tVillage('literacyRate'), value: `${village.literacyRatePercent}%`, bg: '#FFF2E6', color: '#E65100' },
            { label: tVillage('schools'), value: formatNumber(village.schoolsCount), bg: '#EBF2F9', color: '#0F3D6E' },
            { label: tVillage('anganwadi'), value: formatNumber(village.anganwadiCount), bg: '#ECF7EA', color: '#138808' },
          ].map((stat) => (
            <Box
              key={stat.label}
              bg={stat.bg}
              borderWidth="1px"
              borderColor="#E7EDF3"
              borderRadius="16px"
              p="4"
              textAlign="center"
            >
              <Text fontSize={{ base: 'lg', md: 'xl' }} fontWeight="700" color={stat.color}>
                {stat.value}
              </Text>
              <Text textStyle="caption" color="#111827" fontWeight="600" mt="1">
                {stat.label}
              </Text>
            </Box>
          ))}
        </SimpleGrid>

        <SimpleGrid columns={{ base: 1, lg: 2 }} gap="5">
          <BaseCard>
            <Stack gap="3">
              <HStack gap="2">
                <LuBuilding2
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
                  <LuCircleCheck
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
                <LuPhone size={ICON_SIZES.md} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
                <Text as="h2" textStyle="heading4">
                  {tVillage('officeInfo')}
                </Text>
              </HStack>
              <KeyValueList
                items={[
                  { label: locale === 'hi' ? 'पंचायत कोड' : 'Panchayat Code', value: village.code },
                  { label: locale === 'hi' ? 'एलजीडी कोड' : 'LGD Code', value: village.lgdCode },
                  { label: locale === 'hi' ? 'पता' : 'Address', value: village.officeAddress[locale] },
                  { label: locale === 'hi' ? 'कार्यालय समय' : 'Office Hours', value: village.officeHours },
                  { label: locale === 'hi' ? 'हेल्पलाइन' : 'Helpline', value: village.helplineNumber },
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
