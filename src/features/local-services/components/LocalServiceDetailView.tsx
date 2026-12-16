'use client';

import { Badge, Flex, HStack, Stack, Text } from '@chakra-ui/react';
import { useQuery } from '@tanstack/react-query';
import { Phone, Store } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { BaseCard } from '@/components/cards/base-card';
import { PageHeader } from '@/components/common/page-header';
import { ResponsiveContainer } from '@/components/common/responsive-container';
import { KeyValueList } from '@/components/data-display/key-value-list';
import { StatusBadge } from '@/components/data-display/status-badge';
import { ErrorState } from '@/components/feedback/error-state';
import { PageLoader } from '@/components/feedback/page-loader';
import { AppLinkButton } from '@/components/ui/button';
import { LOCAL_SERVICE_CATEGORY_LABELS } from '@/constants/citizen.constants';
import { ROUTES } from '@/config/routes.config';
import { QUERY_KEYS } from '@/lib/query-keys';
import { useMocksReady } from '@/mocks/MockProvider';
import { ICON_SIZES, ICON_STROKE_WIDTH } from '@/theme';
import type { AppLocale } from '@/types';
import { localServicesService } from '../services/local-services.service';

export function LocalServiceDetailView({ serviceId }: { serviceId: string }) {
  const locale = useLocale() as AppLocale;
  const tCommon = useTranslations('common');
  const tNav = useTranslations('navigation');
  const tSrv = useTranslations('localServices');
  const tErrors = useTranslations('errors');

  const mocksReady = useMocksReady();
  const detailQuery = useQuery({
    queryKey: QUERY_KEYS.public.serviceDetail(serviceId),
    queryFn: () => localServicesService.getDetail(serviceId),
    enabled: mocksReady && Boolean(serviceId),
  });

  if (detailQuery.isLoading || !mocksReady) {
    return <PageLoader minHeight="50vh" label={tCommon('loading')} />;
  }

  if (detailQuery.isError || !detailQuery.data?.data) {
    return (
      <ResponsiveContainer>
        <ErrorState
          title={tErrors('genericTitle')}
          description={tErrors('api.notFound')}
          retryLabel={tCommon('retry')}
          onRetry={() => void detailQuery.refetch()}
        />
      </ResponsiveContainer>
    );
  }

  const service = detailQuery.data.data;

  return (
    <ResponsiveContainer>
      <Stack gap="5" maxW="760px" mx="auto">
        <PageHeader
          title={service.businessName}
          breadcrumb={[
            { label: tNav('home'), href: ROUTES.CITIZEN.ROOT },
            { label: tSrv('title'), href: ROUTES.CITIZEN.LOCAL_SERVICES },
            { label: service.businessName },
          ]}
          backButton={{ label: tCommon('back'), fallbackHref: ROUTES.CITIZEN.LOCAL_SERVICES }}
        />

        <BaseCard>
          <Stack gap="4">
            <HStack gap="4" flexWrap="wrap">
              <Flex
                w="16"
                h="16"
                borderRadius="xl"
                bg="primary.50"
                color="action.primary"
                alignItems="center"
                justifyContent="center"
              >
                <Store size={ICON_SIZES.xl} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
              </Flex>
              <Stack gap="1">
                <Text as="h2" textStyle="heading3">
                  {service.businessName}
                </Text>
                <Text textStyle="bodyMedium" color="fg.muted">
                  {service.ownerName}
                </Text>
                <HStack gap="2" flexWrap="wrap">
                  <Badge bg="action.primary.subtle" color="action.primary">
                    {LOCAL_SERVICE_CATEGORY_LABELS[service.category][locale]}
                  </Badge>
                  <StatusBadge
                    variant={service.verificationStatus === 'VERIFIED' ? 'success' : 'warning'}
                    label={service.verificationStatus}
                  />
                  <StatusBadge
                    variant={service.isAvailable ? 'success' : 'neutral'}
                    label={
                      service.isAvailable ? tSrv('availableNow') : tSrv('currentlyUnavailable')
                    }
                  />
                </HStack>
              </Stack>
            </HStack>

            <Text textStyle="bodyMedium">{service.description[locale]}</Text>

            <KeyValueList
              items={[
                { label: tSrv('serviceArea'), value: service.area[locale] },
                { label: tCommon('ward'), value: `${tCommon('ward')} ${service.wardNumber}` },
                { label: tSrv('businessHours'), value: service.businessHours },
                { label: tSrv('publicAddress'), value: service.publicAddress[locale] },
                { label: tSrv('verificationLabel'), value: service.verificationStatus },
              ]}
            />

            <AppLinkButton
              href={`tel:${service.publicContact.replace(/[^+\d]/g, '')}`}
              variant="primary"
              startIcon={<Phone size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} />}
            >
              {service.publicContact}
            </AppLinkButton>
          </Stack>
        </BaseCard>
      </Stack>
    </ResponsiveContainer>
  );
}
