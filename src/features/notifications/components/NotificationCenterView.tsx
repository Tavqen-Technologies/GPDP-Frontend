'use client';

import { Badge, Flex, HStack, Stack, Text } from '@chakra-ui/react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Bell, Check, CheckCheck } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';
import { BaseCard } from '@/components/cards/base-card';
import { PageHeader } from '@/components/common/page-header';
import { ResponsiveContainer } from '@/components/common/responsive-container';
import { FilterBar, type FilterValues } from '@/components/data-display/filter-bar';
import { Pagination } from '@/components/data-display/pagination';
import { EmptyState } from '@/components/feedback/empty-state';
import { ErrorState } from '@/components/feedback/error-state';
import { CardSkeleton } from '@/components/feedback/skeletons';
import { notify } from '@/components/feedback/toast';
import { AppTabs } from '@/components/navigation/tabs';
import { AppButton, AppLinkButton } from '@/components/ui/button';
import { NOTIFICATION_CATEGORY_LABELS } from '@/constants/citizen.constants';
import { ROUTES } from '@/config/routes.config';
import { QUERY_KEYS } from '@/lib/query-keys';
import { useMocksReady } from '@/mocks/MockProvider';
import { useAuthStore } from '@/store';
import { ICON_SIZES, ICON_STROKE_WIDTH } from '@/theme';
import type { AppLocale, NotificationCategory } from '@/types';
import { formatDate, formatTime } from '@/utils/format-date';
import { isSafeInternalPath } from '@/utils/routes';
import { notificationService } from '../services/notification.service';

export function NotificationCenterView() {
  const queryClient = useQueryClient();
  const locale = useLocale() as AppLocale;
  const tCommon = useTranslations('common');
  const tNav = useTranslations('navigation');
  const tNotif = useTranslations('notifications');
  const tErrors = useTranslations('errors');

  const user = useAuthStore((state) => state.user);
  const mocksReady = useMocksReady();
  const [tab, setTab] = useState<'all' | 'unread'>('all');
  const [filters, setFilters] = useState<FilterValues>({ category: '' });
  const [page, setPage] = useState(1);

  const listQuery = useQuery({
    queryKey: QUERY_KEYS.userScoped.notifications(user?.id ?? 'anon', {
      page,
      limit: 10,
      filters: { ...filters, unreadOnly: tab === 'unread' ? 'true' : '' },
    }),
    queryFn: () =>
      notificationService.list(
        {
          page,
          limit: 10,
          category: filters.category || undefined,
          unreadOnly: tab === 'unread' ? true : undefined,
        },
        user?.id,
      ),
    enabled: mocksReady && Boolean(user?.id),
  });

  const handleMarkRead = async (id: string) => {
    await notificationService.markRead(id, user?.id);
    await queryClient.invalidateQueries({ queryKey: QUERY_KEYS.userScoped.all });
  };

  const handleMarkAllRead = async () => {
    await notificationService.markAllRead(user?.id);
    await queryClient.invalidateQueries({ queryKey: QUERY_KEYS.userScoped.all });
    notify.success({ title: tNotif('markAllRead') });
  };

  const filterDefs = [
    {
      id: 'category',
      label: tCommon('category'),
      placeholder: tCommon('all'),
      options: (Object.keys(NOTIFICATION_CATEGORY_LABELS) as NotificationCategory[]).map((key) => ({
        value: key,
        label: NOTIFICATION_CATEGORY_LABELS[key][locale],
      })),
    },
  ];

  const items = listQuery.data?.data.items ?? [];
  const unreadCount = listQuery.data?.data.unreadCount ?? 0;
  const pagination = listQuery.data?.data.pagination;

  const content =
    !mocksReady || listQuery.isLoading ? (
      <CardSkeleton count={3} />
    ) : listQuery.isError ? (
      <ErrorState
        title={tErrors('genericTitle')}
        description={tErrors('genericDescription')}
        retryLabel={tCommon('retry')}
        onRetry={() => void listQuery.refetch()}
      />
    ) : items.length === 0 ? (
      <EmptyState title={tNotif('noNotifications')} />
    ) : (
      <Stack gap="3">
        {items.map((item) => (
          <BaseCard key={item.id}>
            <Stack gap="2.5">
              <Flex
                direction={{ base: 'column', sm: 'row' }}
                justifyContent="space-between"
                alignItems={{ base: 'flex-start', sm: 'center' }}
                gap="2"
              >
                <HStack gap="2" flexWrap="wrap">
                  <Bell size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
                  <Badge
                    bg={item.isRead ? 'bg.subtle' : 'action.primary.subtle'}
                    color={item.isRead ? 'fg.muted' : 'action.primary'}
                    variant="subtle"
                    size="sm"
                  >
                    {NOTIFICATION_CATEGORY_LABELS[item.category][locale]}
                  </Badge>
                  {!item.isRead ? (
                    <Badge bg="status.error.subtle" color="status.error.fg" size="sm">
                      {tNotif('unreadTab')}
                    </Badge>
                  ) : null}
                </HStack>
                <Text textStyle="caption" color="fg.muted">
                  {formatDate(item.createdAt, { locale })} •{' '}
                  {formatTime(item.createdAt, { locale })}
                </Text>
              </Flex>

              <Text as="h3" textStyle="heading4">
                {item.title[locale]}
              </Text>
              <Text textStyle="bodySmall" color="fg.muted">
                {item.message[locale]}
              </Text>

              <HStack gap="2" flexWrap="wrap" justifyContent="flex-end" pt="1">
                {item.targetRoute && isSafeInternalPath(item.targetRoute) ? (
                  <AppLinkButton href={item.targetRoute} size="sm" variant="outline">
                    {tNotif('openRelated')}
                  </AppLinkButton>
                ) : null}

                {!item.isRead ? (
                  <AppButton
                    size="sm"
                    variant="primary"
                    startIcon={<Check size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} />}
                    onClick={() => void handleMarkRead(item.id)}
                  >
                    {tNotif('markRead')}
                  </AppButton>
                ) : null}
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
          title={`${tNotif('title')} (${unreadCount})`}
          breadcrumb={[
            { label: tNav('home'), href: ROUTES.CITIZEN.ROOT },
            { label: tNotif('title') },
          ]}
          actions={
            <AppButton
              size="sm"
              variant="secondary"
              disabled={unreadCount === 0}
              startIcon={<CheckCheck size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} />}
              onClick={() => void handleMarkAllRead()}
            >
              {tNotif('markAllRead')}
            </AppButton>
          }
        />

        <BaseCard>
          <FilterBar
            filters={filterDefs}
            values={filters}
            onChange={(id, val) => {
              setFilters((prev) => ({ ...prev, [id]: val }));
              setPage(1);
            }}
            onClearAll={() => {
              setFilters({ category: '' });
              setPage(1);
            }}
          />
        </BaseCard>

        <AppTabs
          value={tab}
          onValueChange={(val: string) => {
            setTab(val as 'all' | 'unread');
            setPage(1);
          }}
          items={[
            { value: 'all', label: tNotif('allTab'), content },
            { value: 'unread', label: `${tNotif('unreadTab')} (${unreadCount})`, content },
          ]}
        />
      </Stack>
    </ResponsiveContainer>
  );
}
