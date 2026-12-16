'use client';

import { Badge, Box, HStack, Stack, Text } from '@chakra-ui/react';
import { useQuery } from '@tanstack/react-query';
import { Calendar, CheckCircle2, MapPin, MessageSquarePlus } from 'lucide-react';
import dynamic from 'next/dynamic';
import { useLocale, useTranslations } from 'next-intl';
import { BaseCard } from '@/components/cards/base-card';
import { PageHeader } from '@/components/common/page-header';
import { ResponsiveContainer } from '@/components/common/responsive-container';
import { ErrorState } from '@/components/feedback/error-state';
import { PageLoader } from '@/components/feedback/page-loader';
import { CardSkeleton } from '@/components/feedback/skeletons';
import { AppLinkButton } from '@/components/ui/button';
import { ROUTES } from '@/config/routes.config';
import { QUERY_KEYS } from '@/lib/query-keys';
import { useMocksReady } from '@/mocks/MockProvider';
import { ICON_SIZES, ICON_STROKE_WIDTH } from '@/theme';
import type { AppLocale } from '@/types';
import { formatDate, formatTime } from '@/utils/format-date';
import { gramSabhaService } from '../services/gram-sabha.service';

const LazyDocumentViewer = dynamic(
  () => import('@/features/citizen-shared/DocumentViewer').then((mod) => mod.DocumentViewer),
  { ssr: false, loading: () => <CardSkeleton count={1} /> },
);

export function GramSabhaDetailView({ meetingId }: { meetingId: string }) {
  const locale = useLocale() as AppLocale;
  const tCommon = useTranslations('common');
  const tNav = useTranslations('navigation');
  const tGram = useTranslations('gramSabha');
  const tErrors = useTranslations('errors');

  const mocksReady = useMocksReady();
  const detailQuery = useQuery({
    queryKey: QUERY_KEYS.public.gramSabhaDetail(meetingId),
    queryFn: () => gramSabhaService.getDetail(meetingId),
    enabled: mocksReady && Boolean(meetingId),
  });

  if (detailQuery.isLoading || !mocksReady) {
    return <PageLoader minHeight="50vh" label={tCommon('loading')} />;
  }

  if (detailQuery.isError || !detailQuery.data?.data) {
    return (
      <ResponsiveContainer>
        <ErrorState
          title={tErrors('genericTitle')}
          description={tErrors('api.notFound')}
          retryLabel={tCommon('retry')}
          onRetry={() => void detailQuery.refetch()}
        />
      </ResponsiveContainer>
    );
  }

  const meeting = detailQuery.data.data;

  return (
    <ResponsiveContainer>
      <Stack gap="5">
        <PageHeader
          title={meeting.title[locale]}
          breadcrumb={[
            { label: tNav('home'), href: ROUTES.CITIZEN.ROOT },
            { label: tGram('title'), href: ROUTES.CITIZEN.GRAM_SABHA },
            { label: meeting.title[locale] },
          ]}
          backButton={{ label: tCommon('back'), fallbackHref: ROUTES.CITIZEN.GRAM_SABHA }}
          actions={
            <AppLinkButton
              href={ROUTES.CITIZEN.GRAM_SABHA_SUGGESTION(meeting.id)}
              variant="primary"
              startIcon={<MessageSquarePlus size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} />}
            >
              {locale === 'hi' ? 'सुझाव भेजें' : 'Send Suggestion'}
            </AppLinkButton>
          }
        />

        <BaseCard>
          <Stack gap="3">
            <HStack gap="4" flexWrap="wrap" color="fg.muted">
              <HStack gap="1.5">
                <Calendar size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
                <Text textStyle="bodySmall">
                  {formatDate(meeting.scheduledAt, { locale })} •{' '}
                  {formatTime(meeting.scheduledAt, { locale })}
                </Text>
              </HStack>
              <HStack gap="1.5">
                <MapPin size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
                <Text textStyle="bodySmall">{meeting.venue[locale]}</Text>
              </HStack>
            </HStack>

            <Text textStyle="heading4">{tGram('agendaTitle')}</Text>
            <Text textStyle="bodyMedium">{meeting.agenda[locale]}</Text>

            <Stack gap="2" pt="2">
              {meeting.agendaItems.map((item, idx) => (
                <HStack key={idx} gap="2" alignItems="flex-start">
                  <CheckCircle2
                    size={ICON_SIZES.sm}
                    strokeWidth={ICON_STROKE_WIDTH}
                    aria-hidden="true"
                  />
                  <Text textStyle="bodySmall">{item[locale]}</Text>
                </HStack>
              ))}
            </Stack>
          </Stack>
        </BaseCard>

        {meeting.documents.length > 0 ? (
          <Stack gap="3">
            <Text as="h2" textStyle="heading4">
              {tGram('supportingDocs')}
            </Text>
            {meeting.documents.map((doc) => (
              <LazyDocumentViewer key={doc.id} url={doc.url} title={doc.title[locale]} type="PDF" />
            ))}
          </Stack>
        ) : null}

        <BaseCard>
          <Stack gap="3">
            <HStack justifyContent="space-between">
              <Text as="h2" textStyle="heading4">
                {locale === 'hi' ? 'नागरिकों द्वारा भेजे गए सुझाव' : 'Submitted Citizen Suggestions'}
              </Text>
              <Badge bg="action.primary.subtle" color="action.primary">
                {meeting.suggestions.length}
              </Badge>
            </HStack>
            {meeting.suggestions.length === 0 ? (
              <Text textStyle="bodySmall" color="fg.muted">
                {tCommon('noData')}
              </Text>
            ) : (
              <Stack gap="2.5">
                {meeting.suggestions.map((sug) => (
                  <Box key={sug.id} p="3" borderRadius="md" bg="bg.muted">
                    <HStack justifyContent="space-between" mb="1" flexWrap="wrap">
                      <Text textStyle="label" fontWeight="semibold">
                        {sug.topic} ({tCommon('ward')} {sug.wardNumber})
                      </Text>
                      <Badge variant="outline" size="sm">
                        {sug.referenceId}
                      </Badge>
                    </HStack>
                    <Text textStyle="bodySmall">{sug.suggestion}</Text>
                  </Box>
                ))}
              </Stack>
            )}
          </Stack>
        </BaseCard>
      </Stack>
    </ResponsiveContainer>
  );
}
