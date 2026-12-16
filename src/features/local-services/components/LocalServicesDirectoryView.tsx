'use client';

import { Badge, Box, Flex, HStack, SimpleGrid, Stack, Text } from '@chakra-ui/react';
import { useQuery } from '@tanstack/react-query';
import { Clock, MapPin, Phone } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';
import { BaseCard } from '@/components/cards/base-card';
import { PageHeader } from '@/components/common/page-header';
import { ResponsiveContainer } from '@/components/common/responsive-container';
import { FilterBar, type FilterValues } from '@/components/data-display/filter-bar';
import { Pagination } from '@/components/data-display/pagination';
import { SearchBar } from '@/components/data-display/search-bar';
import { StatusBadge } from '@/components/data-display/status-badge';
import { EmptyState } from '@/components/feedback/empty-state';
import { ErrorState } from '@/components/feedback/error-state';
import { CardSkeleton } from '@/components/feedback/skeletons';
import { SwitchField } from '@/components/forms/switch-field';
import { AppLinkButton } from '@/components/ui/button';
import { LOCAL_SERVICE_CATEGORY_LABELS } from '@/constants/citizen.constants';
import { ROUTES } from '@/config/routes.config';
import { useDebounce } from '@/hooks';
import { QUERY_KEYS } from '@/lib/query-keys';
import { useMocksReady } from '@/mocks/MockProvider';
import { ICON_SIZES, ICON_STROKE_WIDTH } from '@/theme';
import type { AppLocale, LocalServiceCategory } from '@/types';
import { localServicesService } from '../services/local-services.service';

const WARD_OPTIONS = Array.from({ length: 15 }, (_, index) => {
  const num = String(index + 1).padStart(2, '0');
  return { value: num, label: `वार्ड ${num}` };
});

export function LocalServicesDirectoryView() {
  const locale = useLocale() as AppLocale;
  const tCommon = useTranslations('common');
  const tNav = useTranslations('navigation');
  const tSrv = useTranslations('localServices');
  const tErrors = useTranslations('errors');

  const mocksReady = useMocksReady();
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search.trim(), 300);
  const [filters, setFilters] = useState<FilterValues>({ category: '', ward: '' });
  const [availableOnly, setAvailableOnly] = useState(false);
  const [page, setPage] = useState(1);

  const queryParams = {
    page,
    limit: 6,
    search: debouncedSearch || undefined,
    category: filters.category || undefined,
    ward: filters.ward || undefined,
    availableOnly: availableOnly ? true : undefined,
  };

  const servicesQuery = useQuery({
    queryKey: QUERY_KEYS.public.services(queryParams),
    queryFn: () => localServicesService.list(queryParams),
    enabled: mocksReady,
  });

  const filterDefs = [
    {
      id: 'category',
      label: tCommon('category'),
      placeholder: tCommon('all'),
      options: (Object.keys(LOCAL_SERVICE_CATEGORY_LABELS) as LocalServiceCategory[]).map(
        (key) => ({
          value: key,
          label: LOCAL_SERVICE_CATEGORY_LABELS[key][locale],
        }),
      ),
    },
    {
      id: 'ward',
      label: tCommon('ward'),
      placeholder: tCommon('all'),
      options: WARD_OPTIONS,
    },
  ];

  const items = servicesQuery.data?.data.items ?? [];
  const pagination = servicesQuery.data?.data.pagination;

  return (
    <ResponsiveContainer>
      <Stack gap="5">
        <PageHeader
          title={tSrv('title')}
          breadcrumb={[
            { label: tNav('home'), href: ROUTES.CITIZEN.ROOT },
            { label: tSrv('title') },
          ]}
        />

        <BaseCard>
          <Stack gap="4">
            <SearchBar
              label={tCommon('search')}
              placeholder={
                locale === 'hi'
                  ? 'सेवा प्रदाता, इलेक्ट्रीशियन, प्लंबर या क्षेत्र खोजें...'
                  : 'Search electrician, plumber, area, or business...'
              }
              value={search}
              onChange={(next) => {
                setSearch(next);
                setPage(1);
              }}
            />

            <Flex
              direction={{ base: 'column', md: 'row' }}
              justifyContent="space-between"
              alignItems={{ base: 'flex-start', md: 'center' }}
              gap="3"
            >
              <FilterBar
                filters={filterDefs}
                values={filters}
                onChange={(id, val) => {
                  setFilters((prev) => ({ ...prev, [id]: val }));
                  setPage(1);
                }}
                onClearAll={() => {
                  setFilters({ category: '', ward: '' });
                  setAvailableOnly(false);
                  setSearch('');
                  setPage(1);
                }}
              />

              <SwitchField
                name="availableOnlySwitch"
                label={tSrv('onlyAvailableFilter')}
                checked={availableOnly}
                onCheckedChange={(checked: boolean) => {
                  setAvailableOnly(checked);
                  setPage(1);
                }}
              />
            </Flex>
          </Stack>
        </BaseCard>

        {!mocksReady || servicesQuery.isLoading ? (
          <CardSkeleton count={3} />
        ) : servicesQuery.isError ? (
          <ErrorState
            title={tErrors('genericTitle')}
            description={tErrors('genericDescription')}
            retryLabel={tCommon('retry')}
            onRetry={() => void servicesQuery.refetch()}
          />
        ) : items.length === 0 ? (
          <EmptyState title={tSrv('noServices')} />
        ) : (
          <Stack gap="4">
            <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} gap="4">
              {items.map((service) => (
                <BaseCard key={service.id}>
                  <Stack gap="3" h="full" justifyContent="space-between">
                    <Stack gap="2">
                      <HStack justifyContent="space-between" flexWrap="wrap" gap="2">
                        <Badge bg="action.primary.subtle" color="action.primary" variant="subtle">
                          {LOCAL_SERVICE_CATEGORY_LABELS[service.category][locale]}
                        </Badge>
                        <StatusBadge
                          variant={service.isAvailable ? 'success' : 'neutral'}
                          label={
                            service.isAvailable
                              ? tSrv('availableNow')
                              : tSrv('currentlyUnavailable')
                          }
                        />
                      </HStack>

                      <Text as="h3" textStyle="heading4">
                        {service.businessName}
                      </Text>
                      <Text textStyle="bodySmall" fontWeight="medium">
                        {service.ownerName}
                      </Text>
                      <Text textStyle="bodySmall" color="fg.muted">
                        {service.description[locale]}
                      </Text>

                      <HStack gap="1.5" color="fg.muted">
                        <MapPin
                          size={ICON_SIZES.sm}
                          strokeWidth={ICON_STROKE_WIDTH}
                          aria-hidden="true"
                        />
                        <Text textStyle="caption">
                          {tCommon('ward')} {service.wardNumber} • {service.area[locale]}
                        </Text>
                      </HStack>
                      <HStack gap="1.5" color="fg.muted">
                        <Clock
                          size={ICON_SIZES.sm}
                          strokeWidth={ICON_STROKE_WIDTH}
                          aria-hidden="true"
                        />
                        <Text textStyle="caption">{service.businessHours}</Text>
                      </HStack>
                      <HStack gap="1.5">
                        <Phone
                          size={ICON_SIZES.sm}
                          strokeWidth={ICON_STROKE_WIDTH}
                          aria-hidden="true"
                        />
                        <Text textStyle="bodySmall" fontWeight="semibold">
                          {service.publicContact}
                        </Text>
                      </HStack>
                    </Stack>

                    <Box alignSelf="flex-start">
                      <AppLinkButton
                        href={ROUTES.CITIZEN.LOCAL_SERVICE_DETAIL(service.id)}
                        size="sm"
                        variant="primary"
                      >
                        {tCommon('readMore')}
                      </AppLinkButton>
                    </Box>
                  </Stack>
                </BaseCard>
              ))}
            </SimpleGrid>

            {pagination ? (
              <Pagination
                page={pagination.page}
                totalItems={pagination.totalItems}
                pageSize={pagination.limit}
                onPageChange={setPage}
              />
            ) : null}
          </Stack>
        )}
      </Stack>
    </ResponsiveContainer>
  );
}
