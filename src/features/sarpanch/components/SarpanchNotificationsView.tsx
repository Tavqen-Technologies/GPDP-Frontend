import { Box, Flex, HStack, Stack, Text } from '@chakra-ui/react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { LuBell, LuCheckCheck } from 'react-icons/lu';
import { useNavigate } from 'react-router-dom';
import { useLocale } from '@/i18n/I18nContext';
import { useState } from 'react';
import { BaseCard } from '@/components/cards/base-card';
import { EmptyState } from '@/components/feedback/empty-state';
import { ErrorState } from '@/components/feedback/error-state';
import { CardSkeleton } from '@/components/feedback/skeletons';
import { notify } from '@/components/feedback/toast';
import { AppButton, AppLinkButton } from '@/components/ui/button';
import { ROUTES } from '@/config/routes.config';
import { QUERY_KEYS } from '@/lib/query-keys';
import { useMocksReady } from '@/mocks/MockProvider';
import { ICON_STROKE_WIDTH } from '@/theme';
import type { AppLocale } from '@/types';
import { sarpanchService } from '../services/sarpanch.service';
import type { SarpanchNotificationItem } from '../types';
import { SarpanchStatusBadge } from './SarpanchPrimitives';

const TONE_DOT_COLORS: Record<SarpanchNotificationItem['tone'], string> = {
  red: '#DC2626',
  amber: '#B45309',
  indigo: '#4F46E5',
  blue: '#2563EB',
  purple: '#7C3AED',
};

export function SarpanchNotificationsView() {
  const locale = useLocale() as AppLocale;
  const mocksReady = useMocksReady();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<'ALL' | 'UNREAD'>('ALL');
  const [category, setCategory] = useState('ALL');

  const query = useQuery({
    queryKey: QUERY_KEYS.userScoped.sarpanchNotifications(tab, category),
    queryFn: () => sarpanchService.getNotifications(tab, category),
    enabled: mocksReady,
  });

  const markReadMutation = useMutation({
    mutationFn: (id: string) => sarpanchService.markNotificationRead(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['user-scoped', 'sarpanch'] });
    },
  });

  const markAllMutation = useMutation({
    mutationFn: () => sarpanchService.markAllNotificationsRead(),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['user-scoped', 'sarpanch'] });
      notify.success({
        title: locale === 'hi' ? 'सभी सूचनाएँ पढ़ी हुई चिह्नित की गईं' : 'All notifications marked read',
      });
    },
  });

  const items = query.data?.items ?? [];
  const unreadCount = query.data?.unreadCount ?? 0;

  const todayItems = items.filter((n) => n.group === 'TODAY');
  const yesterdayItems = items.filter((n) => n.group === 'YESTERDAY');

  const handleOpenItem = (item: SarpanchNotificationItem) => {
    if (!item.isRead) {
      markReadMutation.mutate(item.id);
    }
    navigate(item.href);
  };

  return (
    <Stack gap={{ base: '5', md: '6' }}>
      <Flex justifyContent="space-between" alignItems="flex-end" gap="4" flexWrap="wrap">
        <Stack gap="1">
          <Text fontSize="0.8125rem" fontWeight="600" color="#0F3D6E">
            GPDP / {locale === 'hi' ? 'सूचनाएँ' : 'Notifications'}
          </Text>
          <Text
            as="h1"
            fontSize={{ base: '1.375rem', md: '1.75rem' }}
            fontWeight="700"
            color="#111827"
          >
            {locale === 'hi' ? 'सूचना केंद्र' : 'Notifications Center'}
          </Text>
          <Text fontSize="0.9375rem" color="#111827">
            {locale === 'hi'
              ? 'लंबित प्रस्ताव, समय सीमा पार शिकायतें और बजट मिलान अलर्ट।'
              : 'Pending proposals, overdue SLA complaints, and reconciliation alerts.'}
          </Text>
        </Stack>

        <HStack gap="2.5" flexWrap="wrap">
          <AppButton
            type="button"
            variant="outline"
            size="sm"
            loading={markAllMutation.isPending}
            disabled={unreadCount === 0}
            startIcon={<LuCheckCheck size={15} strokeWidth={ICON_STROKE_WIDTH} />}
            onClick={() => markAllMutation.mutate()}
          >
            {locale === 'hi' ? 'सभी पढ़ी हुई मानें' : 'Mark All Read'}
          </AppButton>
          <AppLinkButton href={ROUTES.SARPANCH.DASHBOARD} variant="ghost" size="sm">
            {locale === 'hi' ? 'डैशबोर्ड' : 'Dashboard'}
          </AppLinkButton>
        </HStack>
      </Flex>

      <Flex justifyContent="space-between" alignItems="center" gap="3" flexWrap="wrap">
        <HStack gap="2" flexWrap="wrap">
          <AppButton
            type="button"
            size="sm"
            variant="outline"
            bg={tab === 'ALL' ? '#EBF2F9' : '#FFFFFF'}
            color={tab === 'ALL' ? '#0F3D6E' : '#111827'}
            borderColor={tab === 'ALL' ? '#0F3D6E' : '#DCE5EE'}
            _hover={{ bg: tab === 'ALL' ? '#EBF2F9' : '#EBF2F9', color: tab === 'ALL' ? '#0F3D6E' : '#0F3D6E' }}
            onClick={() => setTab('ALL')}
          >
            {locale === 'hi' ? 'सभी' : 'All'}
          </AppButton>
          <AppButton
            type="button"
            size="sm"
            variant="outline"
            bg={tab === 'UNREAD' ? '#EBF2F9' : '#FFFFFF'}
            color={tab === 'UNREAD' ? '#0F3D6E' : '#111827'}
            borderColor={tab === 'UNREAD' ? '#0F3D6E' : '#DCE5EE'}
            _hover={{ bg: tab === 'UNREAD' ? '#EBF2F9' : '#EBF2F9', color: tab === 'UNREAD' ? '#0F3D6E' : '#0F3D6E' }}
            onClick={() => setTab('UNREAD')}
          >
            {locale === 'hi' ? `अपठित (${unreadCount})` : `Unread (${unreadCount})`}
          </AppButton>
        </HStack>

        <HStack gap="1.5" flexWrap="wrap">
          {(
            [
              { key: 'ALL', hi: 'सभी श्रेणियाँ', en: 'All' },
              { key: 'BUDGET', hi: 'बजट', en: 'Budget' },
              { key: 'APPROVALS', hi: 'अनुमोदन', en: 'Approvals' },
              { key: 'COMPLAINTS', hi: 'शिकायतें', en: 'Complaints' },
              { key: 'GRAM_SABHA', hi: 'ग्राम सभा', en: 'Gram Sabha' },
              { key: 'WORKS', hi: 'विकास कार्य', en: 'Works' },
            ] as const
          ).map((cat) => {
            const isSelected = category === cat.key;
            return (
              <AppButton
                key={cat.key}
                type="button"
                size="sm"
                variant="outline"
                bg={isSelected ? '#EBF2F9' : '#FFFFFF'}
                color={isSelected ? '#0F3D6E' : '#111827'}
                borderColor={isSelected ? '#0F3D6E' : '#DCE5EE'}
                _hover={{ bg: isSelected ? '#EBF2F9' : '#EBF2F9', color: isSelected ? '#0F3D6E' : '#0F3D6E' }}
                onClick={() => setCategory(cat.key)}
              >
                {locale === 'hi' ? cat.hi : cat.en}
              </AppButton>
            );
          })}
        </HStack>
      </Flex>

      {!mocksReady || query.isLoading ? <CardSkeleton count={3} /> : null}
      {query.isError ? (
        <ErrorState
          title={locale === 'hi' ? 'सूचनाएँ लोड नहीं हो सकीं' : 'Could not load notifications'}
          description={locale === 'hi' ? 'कृपया पुनः प्रयास करें।' : 'Please try again.'}
          onRetry={() => query.refetch()}
        />
      ) : null}

      {mocksReady && !query.isLoading && !query.isError ? (
        items.length === 0 ? (
          <EmptyState
            title={locale === 'hi' ? 'कोई नई सूचना नहीं है' : 'No notifications'}
            description={
              locale === 'hi'
                ? 'सभी सूचनाएँ पढ़ी जा चुकी हैं।'
                : 'You are all caught up with Panchayat alerts.'
            }
          />
        ) : (
          <Stack gap="5">
            {todayItems.length > 0 ? (
              <Stack gap="2.5">
                <Text fontSize="0.875rem" fontWeight="700" color="#64748B">
                  {locale === 'hi' ? 'आज' : 'Today'}
                </Text>
                {todayItems.map((item) => (
                  <BaseCard
                    key={item.id}
                    bg={item.isRead ? '#FFFFFF' : '#EBF2F9'}
                    borderColor={item.isRead ? '#E7EDF3' : '#DCE5EE'}
                    borderRadius="18px"
                  >
                    <Flex
                      justifyContent="space-between"
                      alignItems="center"
                      gap="3"
                      flexWrap="wrap"
                    >
                      <HStack gap="3" alignItems="flex-start" flex="1" minW="0">
                        <Box
                          mt="1.5"
                          w="10px"
                          h="10px"
                          borderRadius="full"
                          bg={TONE_DOT_COLORS[item.tone]}
                          flexShrink={0}
                        />
                        <Stack gap="0.5" minW="0">
                          <HStack gap="2" flexWrap="wrap">
                            <Text fontSize="0.9375rem" fontWeight="700" color="#111827">
                              {item.title[locale]}
                            </Text>
                            {!item.isRead ? (
                              <SarpanchStatusBadge
                                tone="info"
                                label={locale === 'hi' ? 'नया' : 'New'}
                              />
                            ) : null}
                          </HStack>
                          <Text fontSize="0.8125rem" color="#111827">
                            {item.subtitle[locale]}
                          </Text>
                        </Stack>
                      </HStack>

                      <AppButton
                        type="button"
                        variant={item.isRead ? 'outline' : 'primary'}
                        size="sm"
                        startIcon={<LuBell size={14} strokeWidth={ICON_STROKE_WIDTH} />}
                        onClick={() => handleOpenItem(item)}
                      >
                        {item.actionLabel[locale]}
                      </AppButton>
                    </Flex>
                  </BaseCard>
                ))}
              </Stack>
            ) : null}

            {yesterdayItems.length > 0 ? (
              <Stack gap="2.5">
                <Text fontSize="0.875rem" fontWeight="700" color="#64748B">
                  {locale === 'hi' ? 'कल' : 'Yesterday'}
                </Text>
                {yesterdayItems.map((item) => (
                  <BaseCard
                    key={item.id}
                    bg={item.isRead ? '#FFFFFF' : '#EBF2F9'}
                    borderColor={item.isRead ? '#E7EDF3' : '#DCE5EE'}
                    borderRadius="18px"
                  >
                    <Flex
                      justifyContent="space-between"
                      alignItems="center"
                      gap="3"
                      flexWrap="wrap"
                    >
                      <HStack gap="3" alignItems="flex-start" flex="1" minW="0">
                        <Box
                          mt="1.5"
                          w="10px"
                          h="10px"
                          borderRadius="full"
                          bg={TONE_DOT_COLORS[item.tone]}
                          flexShrink={0}
                        />
                        <Stack gap="0.5" minW="0">
                          <Text fontSize="0.9375rem" fontWeight="700" color="#111827">
                            {item.title[locale]}
                          </Text>
                          <Text fontSize="0.8125rem" color="#111827">
                            {item.subtitle[locale]}
                          </Text>
                        </Stack>
                      </HStack>

                      <AppButton
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => handleOpenItem(item)}
                      >
                        {item.actionLabel[locale]}
                      </AppButton>
                    </Flex>
                  </BaseCard>
                ))}
              </Stack>
            ) : null}
          </Stack>
        )
      ) : null}
    </Stack>
  );
}
