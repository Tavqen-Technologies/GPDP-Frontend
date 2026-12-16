'use client';

import { Badge, Flex, HStack, Stack, Text } from '@chakra-ui/react';
import { useQuery } from '@tanstack/react-query';
import { Calendar, History, MapPin, MessageSquarePlus } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { BaseCard } from '@/components/cards/base-card';
import { PageHeader } from '@/components/common/page-header';
import { ResponsiveContainer } from '@/components/common/responsive-container';
import { StatusBadge } from '@/components/data-display/status-badge';
import { EmptyState } from '@/components/feedback/empty-state';
import { ErrorState } from '@/components/feedback/error-state';
import { CardSkeleton } from '@/components/feedback/skeletons';
import { AppLinkButton } from '@/components/ui/button';
import { ROUTES } from '@/config/routes.config';
import { QUERY_KEYS } from '@/lib/query-keys';
import { useMocksReady } from '@/mocks/MockProvider';
import { ICON_SIZES, ICON_STROKE_WIDTH } from '@/theme';
import type { AppLocale } from '@/types';
import { formatDate, formatTime } from '@/utils/format-date';
import { gramSabhaService } from '../services/gram-sabha.service';

export function GramSabhaListView() {
  const locale = useLocale() as AppLocale;
  const tCommon = useTranslations('common');
  const tNav = useTranslations('navigation');
  const tGram = useTranslations('gramSabha');
  const tErrors = useTranslations('errors');

  const mocksReady = useMocksReady();
  const meetingsQuery = useQuery({
    queryKey: QUERY_KEYS.public.gramSabha({ page: 1, limit: 20 }),
    queryFn: () => gramSabhaService.list({ page: 1, limit: 20 }),
    enabled: mocksReady,
  });

  const items = meetingsQuery.data?.data.items ?? [];
  const upcoming = items.filter((m) => m.status !== 'COMPLETED');

  return (
    <ResponsiveContainer>
      <Stack gap="5">
        <PageHeader
          title={tGram('title')}
          breadcrumb={[
            { label: tNav('home'), href: ROUTES.CITIZEN.ROOT },
            { label: tGram('title') },
          ]}
          actions={
            <AppLinkButton
              href={ROUTES.CITIZEN.GRAM_SABHA_DECISIONS}
              variant="outline"
              startIcon={<History size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} />}
            >
              {tGram('previousDecisionsLink')}
            </AppLinkButton>
          }
        />

        {!mocksReady || meetingsQuery.isLoading ? (
          <CardSkeleton count={2} />
        ) : meetingsQuery.isError ? (
          <ErrorState
            title={tErrors('genericTitle')}
            description={tErrors('genericDescription')}
            retryLabel={tCommon('retry')}
            onRetry={() => void meetingsQuery.refetch()}
          />
        ) : upcoming.length === 0 ? (
          <EmptyState title={tGram('noMeetings')} />
        ) : (
          <Stack gap="4">
            {upcoming.map((meeting) => (
              <BaseCard key={meeting.id}>
                <Stack gap="3">
                  <Flex
                    direction={{ base: 'column', sm: 'row' }}
                    justifyContent="space-between"
                    alignItems={{ base: 'flex-start', sm: 'center' }}
                    gap="2"
                  >
                    <HStack gap="2">
                      <Calendar
                        size={ICON_SIZES.sm}
                        strokeWidth={ICON_STROKE_WIDTH}
                        aria-hidden="true"
                      />
                      <Text textStyle="bodySmall" fontWeight="semibold">
                        {formatDate(meeting.scheduledAt, { locale })} •{' '}
                        {formatTime(meeting.scheduledAt, { locale })}
                      </Text>
                    </HStack>
                    <StatusBadge
                      variant={meeting.status === 'UPCOMING' ? 'info' : 'warning'}
                      label={meeting.status === 'UPCOMING' ? tCommon('upcoming') : meeting.status}
                    />
                  </Flex>

                  <Text as="h3" textStyle="heading4">
                    {meeting.title[locale]}
                  </Text>

                  <HStack gap="1.5" color="fg.muted">
                    <MapPin
                      size={ICON_SIZES.sm}
                      strokeWidth={ICON_STROKE_WIDTH}
                      aria-hidden="true"
                    />
                    <Text textStyle="bodySmall">
                      {tGram('venue')}: {meeting.venue[locale]}
                    </Text>
                  </HStack>

                  <Text textStyle="bodySmall" color="fg.muted">
                    {meeting.agenda[locale]}
                  </Text>

                  <HStack gap="2" flexWrap="wrap" pt="2">
                    <AppLinkButton
                      href={ROUTES.CITIZEN.GRAM_SABHA_DETAIL(meeting.id)}
                      size="sm"
                      variant="primary"
                    >
                      {tCommon('readMore')}
                    </AppLinkButton>
                    <AppLinkButton
                      href={ROUTES.CITIZEN.GRAM_SABHA_SUGGESTION(meeting.id)}
                      size="sm"
                      variant="secondary"
                      startIcon={
                        <MessageSquarePlus size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} />
                      }
                    >
                      {locale === 'hi' ? 'सुझाव भेजें' : 'Send Suggestion'}
                    </AppLinkButton>
                  </HStack>
                </Stack>
              </BaseCard>
            ))}

            <BaseCard>
              <HStack justifyContent="space-between" flexWrap="wrap" gap="3">
                <HStack gap="2">
                  <Badge colorPalette="gray">
                    {items.filter((m) => m.status === 'COMPLETED').length}
                  </Badge>
                  <Text textStyle="bodyMedium" fontWeight="medium">
                    {tGram('previousDecisionsLink')}
                  </Text>
                </HStack>
                <AppLinkButton
                  href={ROUTES.CITIZEN.GRAM_SABHA_DECISIONS}
                  size="sm"
                  variant="outline"
                >
                  {tCommon('viewAll')}
                </AppLinkButton>
              </HStack>
            </BaseCard>
          </Stack>
        )}
      </Stack>
    </ResponsiveContainer>
  );
}
