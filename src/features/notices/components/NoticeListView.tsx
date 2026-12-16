'use client';

import { Badge, Box, Flex, HStack, SimpleGrid, Stack, Text } from '@chakra-ui/react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Bookmark, Paperclip, Share2 } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';
import { BaseCard } from '@/components/cards/base-card';
import { PageHeader } from '@/components/common/page-header';
import { ResponsiveContainer } from '@/components/common/responsive-container';
import { FilterBar, type FilterValues } from '@/components/data-display/filter-bar';
import { Pagination } from '@/components/data-display/pagination';
import { SearchBar } from '@/components/data-display/search-bar';
import { EmptyState } from '@/components/feedback/empty-state';
import { ErrorState } from '@/components/feedback/error-state';
import { CardSkeleton } from '@/components/feedback/skeletons';
import { notify } from '@/components/feedback/toast';
import { DateField } from '@/components/forms/date-field';
import { AppTabs } from '@/components/navigation/tabs';
import { AppButton, AppLinkButton } from '@/components/ui/button';
import { NOTICE_CATEGORY_LABELS } from '@/constants/citizen.constants';
import { ROUTES } from '@/config/routes.config';
import { shareOrCopyLink } from '@/features/citizen-shared';
import { useDebounce } from '@/hooks';
import { QUERY_KEYS } from '@/lib/query-keys';
import { useMocksReady } from '@/mocks/MockProvider';
import { useAuthStore } from '@/store';
import { ICON_SIZES, ICON_STROKE_WIDTH } from '@/theme';
import type { AppLocale, Notice, NoticeCategory } from '@/types';
import { formatDate } from '@/utils/format-date';
import { noticeService } from '../services/notice.service';

export function NoticeListView() {
  const queryClient = useQueryClient();
  const locale = useLocale() as AppLocale;
  const tCommon = useTranslations('common');
  const tNav = useTranslations('navigation');
  const tNotices = useTranslations('notices');
  const tErrors = useTranslations('errors');

  const user = useAuthStore((state) => state.user);
  const mocksReady = useMocksReady();

  const [tab, setTab] = useState<'latest' | 'saved'>('latest');
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search.trim(), 300);
  const [filters, setFilters] = useState<FilterValues>({ category: '' });
  const [fromDate, setFromDate] = useState('');
  const [page, setPage] = useState(1);

  const queryParams = {
    page,
    limit: 6,
    search: debouncedSearch || undefined,
    category: filters.category || undefined,
    savedOnly: tab === 'saved' ? true : undefined,
    fromDate: fromDate || undefined,
  };

  const noticesQuery = useQuery({
    queryKey: QUERY_KEYS.public.notices(queryParams),
    queryFn: () => noticeService.list(queryParams, user?.id),
    enabled: mocksReady,
  });

  const handleToggleSave = async (notice: Notice) => {
    try {
      const res = await noticeService.toggleSave(notice.id, user?.id);
      await queryClient.invalidateQueries({ queryKey: QUERY_KEYS.public.all });
      notify.success({
        title: res.data.isSavedByCitizen ? tNotices('savedNotice') : tNotices('saveNotice'),
        description: notice.title[locale],
      });
    } catch {
      notify.error({ title: tErrors('genericTitle') });
    }
  };

  const filterDefs = [
    {
      id: 'category',
      label: tCommon('category'),
      placeholder: tCommon('all'),
      options: (Object.keys(NOTICE_CATEGORY_LABELS) as NoticeCategory[]).map((key) => ({
        value: key,
        label: NOTICE_CATEGORY_LABELS[key][locale],
      })),
    },
  ];

  const items = noticesQuery.data?.data.items ?? [];
  const pagination = noticesQuery.data?.data.pagination;

  const listBody =
    !mocksReady || noticesQuery.isLoading ? (
      <CardSkeleton count={3} />
    ) : noticesQuery.isError ? (
      <ErrorState
        title={tErrors('genericTitle')}
        description={tErrors('genericDescription')}
        retryLabel={tCommon('retry')}
        onRetry={() => void noticesQuery.refetch()}
      />
    ) : items.length === 0 ? (
      <EmptyState title={tNotices('noNotices')} />
    ) : (
      <Stack gap="4">
        {items.map((notice) => (
          <BaseCard key={notice.id}>
            <Stack gap="3">
              <Flex
                direction={{ base: 'column', sm: 'row' }}
                justifyContent="space-between"
                alignItems={{ base: 'flex-start', sm: 'center' }}
                gap="2"
              >
                <HStack gap="2" flexWrap="wrap">
                  {notice.isPinned ? (
                    <Badge bg="status.warning.subtle" color="status.warning.fg" size="sm">
                      {tNotices('importantAuthority' in notice ? 'latestTab' : 'latestTab') &&
                        (locale === 'hi' ? 'महत्वपूर्ण' : 'Important')}
                    </Badge>
                  ) : null}
                  <Badge
                    bg="action.primary.subtle"
                    color="action.primary"
                    variant="subtle"
                    size="sm"
                  >
                    {NOTICE_CATEGORY_LABELS[notice.category][locale]}
                  </Badge>
                  {notice.attachmentType !== 'NONE' ? (
                    <Badge variant="outline" size="sm">
                      <HStack gap="1">
                        <Paperclip
                          size={ICON_SIZES.sm}
                          strokeWidth={ICON_STROKE_WIDTH}
                          aria-hidden="true"
                        />
                        <span>{notice.attachmentType}</span>
                      </HStack>
                    </Badge>
                  ) : null}
                </HStack>
                <Text textStyle="caption" color="fg.muted">
                  {formatDate(notice.publishedAt, { locale })}
                </Text>
              </Flex>

              <Stack gap="1">
                <Text as="h3" textStyle="heading4">
                  {notice.title[locale]}
                </Text>
                <Text textStyle="bodySmall" color="fg.muted">
                  {notice.summary[locale]}
                </Text>
                <Text textStyle="caption" color="fg.subtle">
                  {tNotices('issuingAuthority')}: {notice.issuedBy[locale]}
                </Text>
              </Stack>

              <HStack
                gap="2"
                flexWrap="wrap"
                justifyContent="space-between"
                pt="2"
                borderTopWidth="1px"
                borderColor="border.default"
              >
                <HStack gap="2" flexWrap="wrap">
                  <AppButton
                    size="sm"
                    variant={notice.isSavedByCitizen ? 'secondary' : 'outline'}
                    startIcon={<Bookmark size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} />}
                    onClick={() => handleToggleSave(notice)}
                  >
                    {notice.isSavedByCitizen ? tNotices('savedNotice') : tNotices('saveNotice')}
                  </AppButton>
                  <AppButton
                    size="sm"
                    variant="ghost"
                    startIcon={<Share2 size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} />}
                    onClick={() =>
                      void shareOrCopyLink({
                        title: notice.title[locale],
                        path: ROUTES.CITIZEN.NOTICE_DETAIL(notice.id),
                        copiedMessage: tCommon('linkCopied'),
                      })
                    }
                  >
                    {tCommon('share')}
                  </AppButton>
                </HStack>

                <AppLinkButton
                  href={ROUTES.CITIZEN.NOTICE_DETAIL(notice.id)}
                  size="sm"
                  variant="primary"
                >
                  {tCommon('readMore')}
                </AppLinkButton>
              </HStack>
            </Stack>
          </BaseCard>
        ))}

        {pagination ? (
          <Pagination
            page={pagination.page}
            totalItems={pagination.totalItems}
            pageSize={pagination.limit}
            onPageChange={setPage}
          />
        ) : null}
      </Stack>
    );

  return (
    <ResponsiveContainer>
      <Stack gap="5">
        <PageHeader
          title={tNotices('title')}
          breadcrumb={[
            { label: tNav('home'), href: ROUTES.CITIZEN.ROOT },
            { label: tNotices('title') },
          ]}
        />

        <BaseCard>
          <Stack gap="4">
            <SimpleGrid columns={{ base: 1, md: 3 }} gap="3" alignItems="end">
              <Box gridColumn={{ md: 'span 2' }}>
                <SearchBar
                  label={tCommon('search')}
                  placeholder={tCommon('search')}
                  value={search}
                  onChange={(next) => {
                    setSearch(next);
                    setPage(1);
                  }}
                />
              </Box>
              <DateField
                name="noticeFromDate"
                label={tCommon('date')}
                value={fromDate}
                onChange={(e) => {
                  setFromDate(e.target.value);
                  setPage(1);
                }}
              />
            </SimpleGrid>

            <FilterBar
              filters={filterDefs}
              values={filters}
              onChange={(id, val) => {
                setFilters((prev) => ({ ...prev, [id]: val }));
                setPage(1);
              }}
              onClearAll={() => {
                setFilters({ category: '' });
                setFromDate('');
                setSearch('');
                setPage(1);
              }}
            />
          </Stack>
        </BaseCard>

        <AppTabs
          value={tab}
          onValueChange={(val: string) => {
            setTab(val as 'latest' | 'saved');
            setPage(1);
          }}
          items={[
            { value: 'latest', label: tNotices('latestTab'), content: listBody },
            { value: 'saved', label: tNotices('savedTab'), content: listBody },
          ]}
        />
      </Stack>
    </ResponsiveContainer>
  );
}
