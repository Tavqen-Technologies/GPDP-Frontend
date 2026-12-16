'use client';

import { Badge, HStack, Stack, Text } from '@chakra-ui/react';
import { useQuery } from '@tanstack/react-query';
import dynamic from 'next/dynamic';
import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';
import { BaseCard } from '@/components/cards/base-card';
import { PageHeader } from '@/components/common/page-header';
import { ResponsiveContainer } from '@/components/common/responsive-container';
import { StatusBadge } from '@/components/data-display/status-badge';
import { EmptyState } from '@/components/feedback/empty-state';
import { ErrorState } from '@/components/feedback/error-state';
import { CardSkeleton } from '@/components/feedback/skeletons';
import { DateField } from '@/components/forms/date-field';
import { ROUTES } from '@/config/routes.config';
import { QUERY_KEYS } from '@/lib/query-keys';
import { useMocksReady } from '@/mocks/MockProvider';
import type { AppLocale } from '@/types';
import { formatDate } from '@/utils/format-date';
import { gramSabhaService } from '../services/gram-sabha.service';

const LazyDocumentViewer = dynamic(
  () => import('@/features/citizen-shared/DocumentViewer').then((mod) => mod.DocumentViewer),
  { ssr: false, loading: () => <CardSkeleton count={1} /> },
);

export function GramSabhaDecisionsView() {
  const locale = useLocale() as AppLocale;
  const tCommon = useTranslations('common');
  const tNav = useTranslations('navigation');
  const tGram = useTranslations('gramSabha');
  const tErrors = useTranslations('errors');

  const mocksReady = useMocksReady();
  const [fromDate, setFromDate] = useState('');

  const decisionsQuery = useQuery({
    queryKey: QUERY_KEYS.public.gramSabha({
      page: 1,
      limit: 20,
      filters: { status: 'COMPLETED', fromDate },
    }),
    queryFn: () =>
      gramSabhaService.list({
        page: 1,
        limit: 20,
        status: 'COMPLETED',
        fromDate: fromDate || undefined,
      }),
    enabled: mocksReady,
  });

  const pastMeetings = decisionsQuery.data?.data.items ?? [];

  return (
    <ResponsiveContainer>
      <Stack gap="5">
        <PageHeader
          title={tGram('decisionsTitle')}
          breadcrumb={[
            { label: tNav('home'), href: ROUTES.CITIZEN.ROOT },
            { label: tGram('title'), href: ROUTES.CITIZEN.GRAM_SABHA },
            { label: tGram('decisionsTitle') },
          ]}
          backButton={{ label: tCommon('back'), fallbackHref: ROUTES.CITIZEN.GRAM_SABHA }}
        />

        <BaseCard>
          <DateField
            name="decisionsFromDate"
            label={tCommon('date')}
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
          />
        </BaseCard>

        {!mocksReady || decisionsQuery.isLoading ? (
          <CardSkeleton count={2} />
        ) : decisionsQuery.isError ? (
          <ErrorState
            title={tErrors('genericTitle')}
            description={tErrors('genericDescription')}
            retryLabel={tCommon('retry')}
            onRetry={() => void decisionsQuery.refetch()}
          />
        ) : pastMeetings.length === 0 ? (
          <EmptyState title={tGram('noMeetings')} />
        ) : (
          <Stack gap="5">
            {pastMeetings.map((meeting) => (
              <Stack key={meeting.id} gap="4">
                <BaseCard>
                  <Stack gap="3">
                    <HStack justifyContent="space-between" flexWrap="wrap" gap="2">
                      <Text as="h2" textStyle="heading4">
                        {meeting.title[locale]}
                      </Text>
                      <Badge colorPalette="green">
                        {formatDate(meeting.scheduledAt, { locale })}
                      </Badge>
                    </HStack>

                    {meeting.minutesSummary ? (
                      <Text textStyle="bodyMedium">{meeting.minutesSummary[locale]}</Text>
                    ) : null}

                    {meeting.decisions?.map((dec) => (
                      <Stack
                        key={dec.id}
                        p="3"
                        borderRadius="md"
                        bg="bg.muted"
                        borderWidth="1px"
                        borderColor="border.default"
                        gap="1.5"
                      >
                        <HStack justifyContent="space-between" flexWrap="wrap" gap="2">
                          <Text textStyle="label" fontWeight="semibold">
                            {dec.summary[locale]}
                          </Text>
                          <StatusBadge
                            variant={
                              dec.status === 'COMPLETED'
                                ? 'success'
                                : dec.status === 'IN_PROGRESS'
                                  ? 'warning'
                                  : 'neutral'
                            }
                            label={dec.status}
                          />
                        </HStack>
                        <Text textStyle="caption" color="fg.muted">
                          {dec.owner[locale]}
                        </Text>
                      </Stack>
                    ))}
                  </Stack>
                </BaseCard>

                {meeting.minutesUrl ? (
                  <LazyDocumentViewer
                    url={meeting.minutesUrl}
                    title={tGram('minutesLabel')}
                    type="PDF"
                    fileName="gram-sabha-minutes.pdf"
                  />
                ) : null}
              </Stack>
            ))}
          </Stack>
        )}
      </Stack>
    </ResponsiveContainer>
  );
}
