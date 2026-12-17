'use client';

import { Badge, Box, chakra, Flex, HStack, Stack, Text } from '@chakra-ui/react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowRight, Check, CheckCheck } from 'lucide-react';
import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';
import { BaseCard } from '@/components/cards/base-card';
import { PageHeader } from '@/components/common/page-header';
import { ResponsiveContainer } from '@/components/common/responsive-container';
import { Pagination } from '@/components/data-display/pagination';
import { EmptyState } from '@/components/feedback/empty-state';
import { ErrorState } from '@/components/feedback/error-state';
import { CardSkeleton } from '@/components/feedback/skeletons';
import { notify } from '@/components/feedback/toast';
import { AppButton } from '@/components/ui/button';
import { NOTIFICATION_CATEGORY_LABELS } from '@/constants/citizen.constants';
import { ROUTES } from '@/config/routes.config';
import { QUERY_KEYS } from '@/lib/query-keys';
import { useMocksReady } from '@/mocks/MockProvider';
import { useAuthStore } from '@/store';
import {
  CITIZEN_PASTEL_BADGES,
  type CitizenPastelTone,
  ICON_SIZES,
  ICON_STROKE_WIDTH,
} from '@/theme';
import type { AppLocale, NotificationCategory } from '@/types';
import { formatDate, formatTime } from '@/utils/format-date';
import { isSafeInternalPath } from '@/utils/routes';
import { notificationService } from '../services/notification.service';

const NOTIF_TONE: Record<NotificationCategory, CitizenPastelTone> = {
  IMPORTANT: 'orange',
  COMPLAINT: 'blue',
  MEETING: 'purple',
  NOTICE: 'blue',
  SCHEME: 'green',
  PROJECT: 'green',
  GENERAL: 'neutral',
};

export function NotificationCenterView() {
  const queryClient = useQueryClient();
  const locale = useLocale() as AppLocale;
  const tCommon = useTranslations('common');
  const tNav = useTranslations('navigation');
  const tNotif = useTranslations('notifications');
  const tErrors = useTranslations('errors');

  const user = useAuthStore((state) => state.user);
  const mocksReady = useMocksReady();
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [page, setPage] = useState(1);

  const listQuery = useQuery({
    queryKey: QUERY_KEYS.userScoped.notifications(user?.id ?? 'anon', {
      page,
      limit: 10,
      filters: { category: selectedCategory, unreadOnly: unreadOnly ? 'true' : '' },
    }),
    queryFn: () =>
      notificationService.list(
        {
          page,
          limit: 10,
          category: selectedCategory || undefined,
          unreadOnly: unreadOnly ? true : undefined,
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

  const items = listQuery.data?.data.items ?? [];
  const unreadCount = listQuery.data?.data.unreadCount ?? 0;
  const pagination = listQuery.data?.data.pagination;
  const categories = Object.keys(NOTIFICATION_CATEGORY_LABELS) as NotificationCategory[];

  return (
    <ResponsiveContainer>
      <Stack gap="5">
        <PageHeader
          title={`${tNotif('title')} (${unreadCount})`}
          description={
            locale === 'hi'
              ? 'शिकायतों, ग्राम सभा और ज़रूरी सूचनाओं के व्यक्तिगत अलर्ट।'
              : 'Personal updates for complaints, Gram Sabha suggestions, and official notices.'
          }
          breadcrumb={[
            { label: tNav('home'), href: ROUTES.CITIZEN.ROOT },
            { label: tNotif('title') },
          ]}
          actions={
            <AppButton
              size="sm"
              variant="outline"
              disabled={unreadCount === 0}
              startIcon={<CheckCheck size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} />}
              onClick={() => void handleMarkAllRead()}
            >
              {tNotif('markAllRead')}
            </AppButton>
          }
        />

        {/* Pill Filters matching PDF Pages 13 & 26 */}
        <HStack gap="2" flexWrap="wrap">
          <chakra.button
            type="button"
            aria-pressed={!unreadOnly && selectedCategory === ''}
            onClick={() => {
              setUnreadOnly(false);
              setSelectedCategory('');
              setPage(1);
            }}
            px="3.5"
            py="1.5"
            minH="9"
            borderRadius="md"
            borderWidth="1px"
            borderColor={
              !unreadOnly && selectedCategory === '' ? 'action.primary' : 'border.default'
            }
            bg={!unreadOnly && selectedCategory === '' ? 'action.primary' : 'bg.surface'}
            color={!unreadOnly && selectedCategory === '' ? 'white' : 'fg.default'}
            fontSize="sm"
            fontWeight="semibold"
          >
            {tNotif('allTab')}
          </chakra.button>

          <chakra.button
            type="button"
            aria-pressed={unreadOnly}
            onClick={() => {
              setUnreadOnly(true);
              setSelectedCategory('');
              setPage(1);
            }}
            px="3.5"
            py="1.5"
            minH="9"
            borderRadius="md"
            borderWidth="1px"
            borderColor={unreadOnly ? 'action.primary' : 'border.default'}
            bg={unreadOnly ? 'action.primary' : 'bg.surface'}
            color={unreadOnly ? 'white' : 'fg.default'}
            fontSize="sm"
            fontWeight="medium"
          >
            {tNotif('unreadTab')} ({unreadCount})
          </chakra.button>

          {categories.map((cat) => {
            const active = !unreadOnly && selectedCategory === cat;
            return (
              <chakra.button
                key={cat}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setUnreadOnly(false);
                  setSelectedCategory(cat);
                  setPage(1);
                }}
                px="3"
                py="1.5"
                minH="9"
                borderRadius="md"
                borderWidth="1px"
                borderColor={active ? 'action.primary' : 'border.default'}
                bg={active ? 'action.primary' : 'bg.surface'}
                color={active ? 'white' : 'fg.default'}
                fontSize="sm"
                fontWeight="medium"
              >
                {NOTIFICATION_CATEGORY_LABELS[cat][locale]}
              </chakra.button>
            );
          })}
        </HStack>

        {!mocksReady || listQuery.isLoading ? (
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
          <Stack gap="3.5">
            {items.map((item) => {
              const pillStyle = CITIZEN_PASTEL_BADGES[NOTIF_TONE[item.category]];
              const isUnread = !item.isRead;

              return (
                <BaseCard
                  key={item.id}
                  bg={isUnread ? 'citizen.surfaceSoft' : 'bg.surface'}
                  borderColor={isUnread ? 'citizen.borderHover' : 'border.default'}
                >
                  <Stack gap="2.5">
                    <Flex
                      direction={{ base: 'column', sm: 'row' }}
                      justifyContent="space-between"
                      alignItems={{ base: 'flex-start', sm: 'center' }}
                      gap="2"
                    >
                      <HStack gap="2" flexWrap="wrap">
                        {isUnread ? (
                          <Badge
                            bg={CITIZEN_PASTEL_BADGES.orange.bg}
                            color={CITIZEN_PASTEL_BADGES.orange.color}
                            size="sm"
                            borderRadius="full"
                            px="2"
                          >
                            {locale === 'hi' ? 'नई' : 'New'}
                          </Badge>
                        ) : null}
                        <Badge
                          bg={pillStyle.bg}
                          color={pillStyle.color}
                          size="sm"
                          borderRadius="full"
                          px="2.5"
                        >
                          {NOTIFICATION_CATEGORY_LABELS[item.category][locale]}
                        </Badge>
                        <Text textStyle="caption" color="fg.muted">
                          {formatDate(item.createdAt, { locale })} •{' '}
                          {formatTime(item.createdAt, { locale })}
                        </Text>
                      </HStack>
                    </Flex>

                    <Text as="h3" textStyle="heading4">
                      {item.title[locale]}
                    </Text>
                    <Text textStyle="bodySmall" color="fg.muted">
                      {item.message[locale]}
                    </Text>

                    <Flex
                      gap="3"
                      flexWrap="wrap"
                      justifyContent="space-between"
                      alignItems="center"
                      pt="1"
                    >
                      {item.targetRoute && isSafeInternalPath(item.targetRoute) ? (
                        <Box
                          asChild
                          display="inline-flex"
                          alignItems="center"
                          gap="1"
                          fontSize="sm"
                          fontWeight="semibold"
                          color="action.primary"
                          textDecoration="none"
                          _hover={{ textDecoration: 'underline' }}
                        >
                          <Link href={item.targetRoute}>
                            <span>{tNotif('openRelated')}</span>
                            <ArrowRight
                              size={14}
                              strokeWidth={ICON_STROKE_WIDTH}
                              aria-hidden="true"
                            />
                          </Link>
                        </Box>
                      ) : (
                        <Box />
                      )}

                      {isUnread ? (
                        <AppButton
                          size="sm"
                          variant="outline"
                          startIcon={<Check size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} />}
                          onClick={() => void handleMarkRead(item.id)}
                        >
                          {tNotif('markRead')}
                        </AppButton>
                      ) : null}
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
