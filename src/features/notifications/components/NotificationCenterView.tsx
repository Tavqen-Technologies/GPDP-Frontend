import { Badge, Box, chakra, Flex, HStack, Stack, Text } from '@chakra-ui/react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { LuArrowRight, LuCheck, LuCheckCheck } from 'react-icons/lu';
import { Link } from 'react-router-dom';
import { useLocale, useTranslations } from '@/i18n/I18nContext';
import { useState } from 'react';
import { BaseCard } from '@/components/cards/base-card';
import { PageHero } from '@/components/common/PageHero';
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
  const [readTab, setReadTab] = useState<'ALL' | 'UNREAD' | 'READ'>('ALL');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [page, setPage] = useState(1);

  const listQuery = useQuery({
    queryKey: QUERY_KEYS.userScoped.notifications(user?.id ?? 'anon', {
      page,
      limit: 10,
      filters: { category: selectedCategory, readStatus: readTab },
    }),
    queryFn: () =>
      notificationService.list(
        {
          page,
          limit: 10,
          category: selectedCategory || undefined,
          readStatus: readTab,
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
        <PageHero
          title={`${tNotif('title')} (${unreadCount})`}
          subtitle={
            locale === 'hi'
              ? 'शिकायतों, ग्राम सभा और ज़रूरी सूचनाओं के व्यक्तिगत अलर्ट।'
              : 'Personal updates for complaints, Gram Sabha suggestions, and official notices.'
          }
          iconKey="notifications"
          gradient="linear-gradient(120deg, #FCE7F3, #EDE9FE, #F5F3FF)"
          breadcrumb={[
            { label: tNav('home'), href: ROUTES.CITIZEN.ROOT },
            { label: tNotif('title') },
          ]}
          actions={
            <AppButton
              size="sm"
              variant="outline"
              disabled={unreadCount === 0}
              startIcon={<LuCheckCheck size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} />}
              onClick={() => void handleMarkAllRead()}
            >
              {tNotif('markAllRead')}
            </AppButton>
          }
        />

        {/* All / Unread / Read + Category Pill Filters */}
        <HStack gap="2" flexWrap="wrap">
          <chakra.button
            type="button"
            aria-pressed={readTab === 'ALL' && selectedCategory === ''}
            onClick={() => {
              setReadTab('ALL');
              setSelectedCategory('');
              setPage(1);
            }}
            px="3.5"
            py="1.5"
            minH="9"
            borderRadius="12px"
            borderWidth="1px"
            borderColor={readTab === 'ALL' && selectedCategory === '' ? '#5288E8' : '#D7E1EB'}
            bg={readTab === 'ALL' && selectedCategory === '' ? '#DFE8FF' : '#FFFFFF'}
            color={readTab === 'ALL' && selectedCategory === '' ? '#174D88' : '#344553'}
            fontSize="sm"
            fontWeight="semibold"
          >
            {tNotif('allTab')}
          </chakra.button>

          <chakra.button
            type="button"
            aria-pressed={readTab === 'UNREAD'}
            onClick={() => {
              setReadTab('UNREAD');
              setSelectedCategory('');
              setPage(1);
            }}
            px="3.5"
            py="1.5"
            minH="9"
            borderRadius="12px"
            borderWidth="1px"
            borderColor={readTab === 'UNREAD' ? '#5288E8' : '#D7E1EB'}
            bg={readTab === 'UNREAD' ? '#DFE8FF' : '#FFFFFF'}
            color={readTab === 'UNREAD' ? '#174D88' : '#344553'}
            fontSize="sm"
            fontWeight="medium"
          >
            {tNotif('unreadTab')} ({unreadCount})
          </chakra.button>

          <chakra.button
            type="button"
            aria-pressed={readTab === 'READ'}
            onClick={() => {
              setReadTab('READ');
              setSelectedCategory('');
              setPage(1);
            }}
            px="3.5"
            py="1.5"
            minH="9"
            borderRadius="12px"
            borderWidth="1px"
            borderColor={readTab === 'READ' ? '#5288E8' : '#D7E1EB'}
            bg={readTab === 'READ' ? '#DFE8FF' : '#FFFFFF'}
            color={readTab === 'READ' ? '#174D88' : '#344553'}
            fontSize="sm"
            fontWeight="medium"
          >
            {locale === 'hi' ? 'पढ़ी गई' : 'Read'}
          </chakra.button>

          {categories.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <chakra.button
                key={cat}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setReadTab('ALL');
                  setSelectedCategory(cat);
                  setPage(1);
                }}
                px="3"
                py="1.5"
                minH="9"
                borderRadius="12px"
                borderWidth="1px"
                borderColor={active ? '#5288E8' : '#D7E1EB'}
                bg={active ? '#DFE8FF' : '#FFFFFF'}
                color={active ? '#174D88' : '#344553'}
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
                          <Link to={item.targetRoute}>
                            <span>{tNotif('openRelated')}</span>
                            <LuArrowRight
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
                          startIcon={<LuCheck size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} />}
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
