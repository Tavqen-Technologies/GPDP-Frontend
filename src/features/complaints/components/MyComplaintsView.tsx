'use client';

import { Badge, Box, Flex, HStack, SimpleGrid, Stack, Text } from '@chakra-ui/react';
import { useQuery } from '@tanstack/react-query';
import { FilePlus2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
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
import { DateField } from '@/components/forms/date-field';
import { AppLinkButton } from '@/components/ui/button';
import { COMPLAINT_CATEGORY_LABELS, COMPLAINT_STATUS_LABELS } from '@/constants/citizen.constants';
import { ROUTES } from '@/config/routes.config';
import { useDebounce } from '@/hooks';
import { QUERY_KEYS } from '@/lib/query-keys';
import { useMocksReady } from '@/mocks/MockProvider';
import { useAuthStore } from '@/store';
import { ICON_SIZES, ICON_STROKE_WIDTH } from '@/theme';
import type { AppLocale, ComplaintCategory, ComplaintStatus } from '@/types';
import { formatDate } from '@/utils/format-date';
import { complaintService } from '../services/complaint.service';

export function MyComplaintsView() {
  const router = useRouter();
  const locale = useLocale() as AppLocale;
  const tCommon = useTranslations('common');
  const tNav = useTranslations('navigation');
  const tCmp = useTranslations('complaints');
  const tErrors = useTranslations('errors');

  const user = useAuthStore((state) => state.user);
  const mocksReady = useMocksReady();

  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search.trim(), 300);
  const [filters, setFilters] = useState<FilterValues>({ status: '', category: '' });
  const [fromDate, setFromDate] = useState('');
  const [page, setPage] = useState(1);

  const listQuery = useQuery({
    queryKey: QUERY_KEYS.userScoped.complaints(user?.id ?? 'anon', {
      page,
      limit: 6,
      search: debouncedSearch,
      filters: { ...filters, fromDate },
    }),
    queryFn: () =>
      complaintService.list(
        {
          page,
          limit: 6,
          search: debouncedSearch || undefined,
          status: filters.status || undefined,
          category: filters.category || undefined,
          fromDate: fromDate || undefined,
        },
        user?.id,
      ),
    enabled: mocksReady && Boolean(user?.id),
  });

  const statusOptions = (Object.keys(COMPLAINT_STATUS_LABELS) as ComplaintStatus[]).map((key) => ({
    value: key,
    label: COMPLAINT_STATUS_LABELS[key].label[locale],
  }));

  const categoryOptions = (Object.keys(COMPLAINT_CATEGORY_LABELS) as ComplaintCategory[]).map(
    (key) => ({
      value: key,
      label: COMPLAINT_CATEGORY_LABELS[key][locale],
    }),
  );

  const filterDefs = [
    {
      id: 'status',
      label: tCommon('status'),
      placeholder: tCommon('all'),
      options: statusOptions,
    },
    {
      id: 'category',
      label: tCommon('category'),
      placeholder: tCommon('all'),
      options: categoryOptions,
    },
  ];

  const items = listQuery.data?.data.items ?? [];
  const pagination = listQuery.data?.data.pagination;

  return (
    <ResponsiveContainer>
      <Stack gap="5">
        <PageHeader
          title={tCmp('title')}
          breadcrumb={[
            { label: tNav('home'), href: ROUTES.CITIZEN.ROOT },
            { label: tCmp('title') },
          ]}
          actions={
            <AppLinkButton
              href={ROUTES.CITIZEN.COMPLAINT_NEW}
              variant="primary"
              startIcon={<FilePlus2 size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} />}
            >
              {tCmp('newComplaint')}
            </AppLinkButton>
          }
        />

        <BaseCard>
          <Stack gap="4">
            <SimpleGrid columns={{ base: 1, md: 3 }} gap="3" alignItems="end">
              <Box gridColumn={{ md: 'span 2' }}>
                <SearchBar
                  label={tCommon('search')}
                  placeholder={
                    locale === 'hi'
                      ? 'शिकायत ID या विषय से खोजें...'
                      : 'Search by complaint ID or title...'
                  }
                  value={search}
                  onChange={(next) => {
                    setSearch(next);
                    setPage(1);
                  }}
                />
              </Box>
              <DateField
                name="fromDate"
                label={tCommon('date')}
                value={fromDate}
                onChange={(event) => {
                  setFromDate(event.target.value);
                  setPage(1);
                }}
              />
            </SimpleGrid>

            <FilterBar
              filters={filterDefs}
              values={filters}
              onChange={(id, value) => {
                setFilters((prev) => ({ ...prev, [id]: value }));
                setPage(1);
              }}
              onClearAll={() => {
                setFilters({ status: '', category: '' });
                setFromDate('');
                setSearch('');
                setPage(1);
              }}
            />
          </Stack>
        </BaseCard>

        {listQuery.isLoading || !mocksReady ? (
          <CardSkeleton count={3} />
        ) : listQuery.isError ? (
          <ErrorState
            title={tErrors('genericTitle')}
            description={tErrors('genericDescription')}
            retryLabel={tCommon('retry')}
            onRetry={() => void listQuery.refetch()}
          />
        ) : items.length === 0 ? (
          <EmptyState
            title={tCmp('noComplaints')}
            description={
              locale === 'hi'
                ? 'आपकी दर्ज की गई शिकायतें यहाँ दिखाई देंगी।'
                : 'Your registered complaints will appear here.'
            }
            actionLabel={tCmp('newComplaint')}
            onAction={() => router.push(ROUTES.CITIZEN.COMPLAINT_NEW)}
          />
        ) : (
          <Stack gap="4">
            {items.map((complaint) => {
              const statusInfo = COMPLAINT_STATUS_LABELS[complaint.status];
              return (
                <BaseCard key={complaint.id}>
                  <Stack gap="3">
                    <Flex
                      direction={{ base: 'column', sm: 'row' }}
                      justifyContent="space-between"
                      alignItems={{ base: 'flex-start', sm: 'center' }}
                      gap="2"
                    >
                      <HStack gap="2" flexWrap="wrap">
                        <Badge
                          bg="action.primary.subtle"
                          color="action.primary"
                          borderColor="primary.200"
                          variant="outline"
                          size="sm"
                        >
                          {complaint.ticketNumber}
                        </Badge>
                        <Badge colorPalette="gray" variant="subtle" size="sm">
                          {COMPLAINT_CATEGORY_LABELS[complaint.category][locale]}
                        </Badge>
                      </HStack>
                      <StatusBadge
                        variant={statusInfo.semantic}
                        label={statusInfo.label[locale]}
                        showDot
                      />
                    </Flex>

                    <Stack gap="1">
                      <Text as="h3" textStyle="heading4">
                        {complaint.title}
                      </Text>
                      <Text textStyle="bodySmall" color="fg.muted">
                        {complaint.description}
                      </Text>
                    </Stack>

                    <Flex
                      direction={{ base: 'column', sm: 'row' }}
                      justifyContent="space-between"
                      alignItems={{ base: 'flex-start', sm: 'center' }}
                      gap="2"
                      pt="2"
                      borderTopWidth="1px"
                      borderColor="border.default"
                    >
                      <HStack gap="3" flexWrap="wrap" color="fg.muted">
                        <Text textStyle="caption">
                          {tCommon('date')}: {formatDate(complaint.createdAt, { locale })}
                        </Text>
                        <Text textStyle="caption">
                          Updated: {formatDate(complaint.updatedAt, { locale })}
                        </Text>
                      </HStack>

                      <AppLinkButton
                        href={ROUTES.CITIZEN.COMPLAINT_DETAIL(complaint.id)}
                        size="sm"
                        variant="primary"
                      >
                        {tCommon('readMore')}
                      </AppLinkButton>
                    </Flex>
                  </Stack>
                </BaseCard>
              );
            })}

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
