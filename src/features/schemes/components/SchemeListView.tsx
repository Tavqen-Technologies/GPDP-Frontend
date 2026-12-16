'use client';

import { Badge, Box, Flex, HStack, SimpleGrid, Stack, Text } from '@chakra-ui/react';
import { useQuery } from '@tanstack/react-query';
import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';
import { BaseCard } from '@/components/cards/base-card';
import { PageHeader } from '@/components/common/page-header';
import { ResponsiveContainer } from '@/components/common/responsive-container';
import { FilterBar, type FilterValues } from '@/components/data-display/filter-bar';
import { Pagination } from '@/components/data-display/pagination';
import { SearchBar } from '@/components/data-display/search-bar';
import { AppAlert } from '@/components/feedback/alert';
import { EmptyState } from '@/components/feedback/empty-state';
import { ErrorState } from '@/components/feedback/error-state';
import { CardSkeleton } from '@/components/feedback/skeletons';
import { SwitchField } from '@/components/forms/switch-field';
import { AppLinkButton } from '@/components/ui/button';
import { SCHEME_CATEGORY_LABELS } from '@/constants/citizen.constants';
import { ROUTES } from '@/config/routes.config';
import { useDebounce } from '@/hooks';
import { QUERY_KEYS } from '@/lib/query-keys';
import { useMocksReady } from '@/mocks/MockProvider';
import type { AppLocale, SchemeCategory } from '@/types';
import { formatDate } from '@/utils/format-date';
import { schemeService } from '../services/scheme.service';

export function SchemeListView() {
  const locale = useLocale() as AppLocale;
  const tCommon = useTranslations('common');
  const tNav = useTranslations('navigation');
  const tSchemes = useTranslations('schemes');
  const tErrors = useTranslations('errors');

  const mocksReady = useMocksReady();
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search.trim(), 300);
  const [filters, setFilters] = useState<FilterValues>({ category: '', status: '' });
  const [deadlineOnly, setDeadlineOnly] = useState(false);
  const [page, setPage] = useState(1);

  const queryParams = {
    page,
    limit: 6,
    search: debouncedSearch || undefined,
    category: filters.category || undefined,
    status: filters.status || undefined,
    hasDeadline: deadlineOnly ? true : undefined,
  };

  const schemesQuery = useQuery({
    queryKey: QUERY_KEYS.public.schemes(queryParams),
    queryFn: () => schemeService.list(queryParams),
    enabled: mocksReady,
  });

  const filterDefs = [
    {
      id: 'category',
      label: tCommon('category'),
      placeholder: tCommon('all'),
      options: (Object.keys(SCHEME_CATEGORY_LABELS) as SchemeCategory[]).map((key) => ({
        value: key,
        label: SCHEME_CATEGORY_LABELS[key][locale],
      })),
    },
    {
      id: 'status',
      label: tCommon('status'),
      placeholder: tCommon('all'),
      options: [
        { value: 'ACTIVE', label: tSchemes('activeOnly') },
        { value: 'UPCOMING', label: tCommon('upcoming') },
      ],
    },
  ];

  const items = schemesQuery.data?.data.items ?? [];
  const pagination = schemesQuery.data?.data.pagination;

  return (
    <ResponsiveContainer>
      <Stack gap="5">
        <PageHeader
          title={tSchemes('title')}
          breadcrumb={[
            { label: tNav('home'), href: ROUTES.CITIZEN.ROOT },
            { label: tSchemes('title') },
          ]}
        />

        <AppAlert
          status="info"
          title={tCommon('demoBadge')}
          description={tSchemes('demoWarning')}
        />

        <BaseCard>
          <Stack gap="4">
            <SearchBar
              label={tCommon('search')}
              placeholder={tCommon('search')}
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
                  setFilters({ category: '', status: '' });
                  setDeadlineOnly(false);
                  setSearch('');
                  setPage(1);
                }}
              />

              <SwitchField
                name="deadlineOnly"
                label={tSchemes('deadlineLabel')}
                checked={deadlineOnly}
                onCheckedChange={(checked: boolean) => {
                  setDeadlineOnly(checked);
                  setPage(1);
                }}
              />
            </Flex>
          </Stack>
        </BaseCard>

        {!mocksReady || schemesQuery.isLoading ? (
          <CardSkeleton count={3} />
        ) : schemesQuery.isError ? (
          <ErrorState
            title={tErrors('genericTitle')}
            description={tErrors('genericDescription')}
            retryLabel={tCommon('retry')}
            onRetry={() => void schemesQuery.refetch()}
          />
        ) : items.length === 0 ? (
          <EmptyState title={tSchemes('noSchemes')} />
        ) : (
          <Stack gap="4">
            <SimpleGrid columns={{ base: 1, md: 2 }} gap="4">
              {items.map((scheme) => (
                <BaseCard key={scheme.id}>
                  <Stack gap="3" h="full" justifyContent="space-between">
                    <Stack gap="2">
                      <HStack justifyContent="space-between" flexWrap="wrap" gap="2">
                        <Badge bg="action.primary.subtle" color="action.primary" variant="subtle">
                          {SCHEME_CATEGORY_LABELS[scheme.category][locale]}
                        </Badge>
                        {scheme.deadline ? (
                          <Badge
                            bg="status.warning.subtle"
                            color="status.warning.fg"
                            borderColor="status.warning.border"
                            variant="outline"
                            size="sm"
                          >
                            {tSchemes('deadlineLabel')}: {formatDate(scheme.deadline, { locale })}
                          </Badge>
                        ) : null}
                      </HStack>

                      <Text as="h3" textStyle="heading4">
                        {scheme.title[locale]}
                      </Text>
                      <Text textStyle="bodySmall" color="fg.muted">
                        {scheme.summary[locale]}
                      </Text>
                      <Text
                        textStyle="bodySmall"
                        fontWeight="semibold"
                        color="status.warning.fg"
                        bg="status.warning.subtle"
                        px="2.5"
                        py="1"
                        borderRadius="sm"
                        alignSelf="flex-start"
                      >
                        {scheme.benefitSummary[locale]}
                      </Text>
                      <Text textStyle="caption" color="fg.subtle">
                        {tSchemes('eligibilityTitle')}: {scheme.eligibility[locale]}
                      </Text>
                    </Stack>

                    <Box alignSelf="flex-start" pt="2">
                      <AppLinkButton
                        href={ROUTES.CITIZEN.SCHEME_DETAIL(scheme.id)}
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
