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
import { ProgressBar } from '@/components/data-display/progress-bar';
import { SearchBar } from '@/components/data-display/search-bar';
import { StatusBadge } from '@/components/data-display/status-badge';
import { AppAlert } from '@/components/feedback/alert';
import { EmptyState } from '@/components/feedback/empty-state';
import { ErrorState } from '@/components/feedback/error-state';
import { CardSkeleton } from '@/components/feedback/skeletons';
import { AppLinkButton } from '@/components/ui/button';
import { PROJECT_STATUS_LABELS } from '@/constants/citizen.constants';
import { ROUTES } from '@/config/routes.config';
import { useDebounce } from '@/hooks';
import { QUERY_KEYS } from '@/lib/query-keys';
import { useMocksReady } from '@/mocks/MockProvider';
import type { AppLocale, ProjectStatus } from '@/types';
import { formatCurrency } from '@/utils/format-currency';
import { formatDate } from '@/utils/format-date';
import { projectService } from '../services/project.service';

const WARD_OPTIONS = Array.from({ length: 15 }, (_, index) => {
  const num = String(index + 1).padStart(2, '0');
  return { value: num, label: `वार्ड ${num}` };
});

export function ProjectListView() {
  const locale = useLocale() as AppLocale;
  const tCommon = useTranslations('common');
  const tNav = useTranslations('navigation');
  const tProjects = useTranslations('projects');
  const tErrors = useTranslations('errors');

  const mocksReady = useMocksReady();
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search.trim(), 300);
  const [filters, setFilters] = useState<FilterValues>({
    status: '',
    category: '',
    ward: '',
  });
  const [page, setPage] = useState(1);

  const queryParams = {
    page,
    limit: 6,
    search: debouncedSearch || undefined,
    status: filters.status || undefined,
    category: filters.category || undefined,
    ward: filters.ward || undefined,
  };

  const projectsQuery = useQuery({
    queryKey: QUERY_KEYS.public.projects(queryParams),
    queryFn: () => projectService.list(queryParams),
    enabled: mocksReady,
  });

  const filterDefs = [
    {
      id: 'status',
      label: tCommon('status'),
      placeholder: tCommon('all'),
      options: (Object.keys(PROJECT_STATUS_LABELS) as ProjectStatus[]).map((key) => ({
        value: key,
        label: PROJECT_STATUS_LABELS[key].label[locale],
      })),
    },
    {
      id: 'category',
      label: tCommon('category'),
      placeholder: tCommon('all'),
      options: [
        { value: 'ROAD', label: locale === 'hi' ? 'सड़क एवं नाली' : 'Road & Drain' },
        { value: 'WATER', label: locale === 'hi' ? 'पेयजल' : 'Water Supply' },
        { value: 'SOLAR', label: locale === 'hi' ? 'सौर ऊर्जा' : 'Solar Energy' },
        { value: 'SANITATION', label: locale === 'hi' ? 'स्वच्छता' : 'Sanitation' },
      ],
    },
    {
      id: 'ward',
      label: tCommon('ward'),
      placeholder: tCommon('all'),
      options: WARD_OPTIONS,
    },
  ];

  const items = projectsQuery.data?.data.items ?? [];
  const pagination = projectsQuery.data?.data.pagination;

  return (
    <ResponsiveContainer>
      <Stack gap="5">
        <PageHeader
          title={tProjects('title')}
          breadcrumb={[
            { label: tNav('home'), href: ROUTES.CITIZEN.ROOT },
            { label: tProjects('title') },
          ]}
        />

        <AppAlert
          status="info"
          title={tCommon('demoBadge')}
          description={tProjects('demoFinancialNote')}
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
            <FilterBar
              filters={filterDefs}
              values={filters}
              onChange={(id, val) => {
                setFilters((prev) => ({ ...prev, [id]: val }));
                setPage(1);
              }}
              onClearAll={() => {
                setFilters({ status: '', category: '', ward: '' });
                setSearch('');
                setPage(1);
              }}
            />
          </Stack>
        </BaseCard>

        {!mocksReady || projectsQuery.isLoading ? (
          <CardSkeleton count={3} />
        ) : projectsQuery.isError ? (
          <ErrorState
            title={tErrors('genericTitle')}
            description={tErrors('genericDescription')}
            retryLabel={tCommon('retry')}
            onRetry={() => void projectsQuery.refetch()}
          />
        ) : items.length === 0 ? (
          <EmptyState title={tProjects('noProjects')} />
        ) : (
          <Stack gap="4">
            <SimpleGrid columns={{ base: 1, md: 2 }} gap="4">
              {items.map((project) => {
                const statusInfo = PROJECT_STATUS_LABELS[project.status];
                return (
                  <BaseCard key={project.id}>
                    <Stack gap="3">
                      <Flex justifyContent="space-between" flexWrap="wrap" gap="2">
                        <Badge
                          bg="action.primary.subtle"
                          color="action.primary"
                          borderColor="primary.200"
                          variant="outline"
                        >
                          {tCommon('ward')} {project.wardNumber}
                        </Badge>
                        <StatusBadge
                          variant={statusInfo.semantic}
                          label={statusInfo.label[locale]}
                          showDot
                        />
                      </Flex>

                      <Text as="h3" textStyle="heading4">
                        {project.title[locale]}
                      </Text>
                      <Text textStyle="bodySmall" color="fg.muted">
                        {project.location[locale]}
                      </Text>

                      <ProgressBar
                        value={project.progressPercent}
                        label={tProjects('progress')}
                        showPercentage
                        status={project.status === 'COMPLETED' ? 'success' : 'info'}
                      />

                      <HStack justifyContent="space-between" flexWrap="wrap" gap="2">
                        <Text textStyle="bodySmall" fontWeight="semibold">
                          {tProjects('approvedBudget')}: {formatCurrency(project.budgetInr)}
                        </Text>
                        <Text textStyle="caption" color="fg.muted">
                          {formatDate(project.startDate, { locale })} →{' '}
                          {formatDate(project.expectedCompletionDate, { locale })}
                        </Text>
                      </HStack>

                      <Box alignSelf="flex-start">
                        <AppLinkButton
                          href={ROUTES.CITIZEN.PROJECT_DETAIL(project.id)}
                          size="sm"
                          variant="primary"
                        >
                          {tCommon('readMore')}
                        </AppLinkButton>
                      </Box>
                    </Stack>
                  </BaseCard>
                );
              })}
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
