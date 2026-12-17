'use client';

import { Badge, Box, HStack, SimpleGrid, Stack, Text } from '@chakra-ui/react';
import { useQuery } from '@tanstack/react-query';
import { Info } from 'lucide-react';
import dynamic from 'next/dynamic';
import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';
import { BaseCard } from '@/components/cards/base-card';
import { PageHero } from '@/components/common/PageHero';
import { GramSabhaMeetingIllustration } from '@/components/common/ModuleIllustrations';
import { ResponsiveContainer } from '@/components/common/responsive-container';
import { EmptyState } from '@/components/feedback/empty-state';
import { ErrorState } from '@/components/feedback/error-state';
import { CardSkeleton } from '@/components/feedback/skeletons';
import { DateField } from '@/components/forms/date-field';
import { ROUTES } from '@/config/routes.config';
import { QUERY_KEYS } from '@/lib/query-keys';
import { useMocksReady } from '@/mocks/MockProvider';
import { CITIZEN_PASTEL_BADGES, ICON_SIZES, ICON_STROKE_WIDTH } from '@/theme';
import type { AppLocale } from '@/types';
import { formatDate } from '@/utils/format-date';
import { gramSabhaService } from '../services/gram-sabha.service';
import { GramSabhaSubNav } from './GramSabhaSubNav';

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
        <PageHero
          title={tGram('decisionsTitle')}
          subtitle={
            locale === 'hi'
              ? 'पारित प्रस्ताव, जिम्मेदार समिति और कार्य प्रगति का विवरण देखें।'
              : 'Passed resolutions, assigned committees, and work progress transparency.'
          }
          iconKey="gramSabha"
          gradient="linear-gradient(120deg, #EDE9FE, #FCE7F3, #F5F3FF)"
          illustration={<GramSabhaMeetingIllustration />}
          breadcrumb={[
            { label: tNav('home'), href: ROUTES.CITIZEN.ROOT },
            { label: tGram('title'), href: ROUTES.CITIZEN.GRAM_SABHA },
            { label: tGram('decisionsTitle') },
          ]}
          backButton={{ label: tCommon('back'), fallbackHref: ROUTES.CITIZEN.GRAM_SABHA }}
        />

        <GramSabhaSubNav activeTab="decisions" />

        <BaseCard>
          <Box maxW="320px">
            <DateField
              name="decisionsFromDate"
              label={tCommon('date')}
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
            />
          </Box>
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
            {pastMeetings.map((meeting) => {
              const decisions = meeting.decisions ?? [];
              const completedCount = decisions.filter((d) => d.status === 'COMPLETED').length;
              const inProgressCount = decisions.filter((d) => d.status === 'IN_PROGRESS').length;
              const plannedCount = decisions.filter((d) => d.status === 'PLANNED').length;

              return (
                <Stack key={meeting.id} gap="4">
                  <BaseCard>
                    <Stack gap="4">
                      <HStack gap="2" flexWrap="wrap">
                        <Badge
                          bg={CITIZEN_PASTEL_BADGES.green.bg}
                          color={CITIZEN_PASTEL_BADGES.green.color}
                          size="sm"
                          borderRadius="full"
                          px="2.5"
                        >
                          {locale === 'hi' ? 'संपन्न बैठक' : 'Completed Meeting'}
                        </Badge>
                        <Text fontSize="xs" fontWeight="medium" color="fg.muted">
                          {formatDate(meeting.scheduledAt, { locale })} • {meeting.venue[locale]}
                        </Text>
                      </HStack>

                      <Text as="h2" textStyle="heading3">
                        {meeting.title[locale]}
                      </Text>

                      {meeting.minutesSummary ? (
                        <Text textStyle="bodySmall" color="fg.muted">
                          {meeting.minutesSummary[locale]}
                        </Text>
                      ) : null}

                      {/* 3 Soft Green Count Tiles (PDF Pages 11 & 24) */}
                      <SimpleGrid columns={{ base: 3, md: 3 }} gap={{ base: 2.5, md: 3.5 }}>
                        <Box layerStyle="citizenGreenTile" textAlign="center">
                          <Text fontSize="xl" fontWeight="bold" color="action.primary">
                            {String(completedCount).padStart(2, '0')}
                          </Text>
                          <Text textStyle="caption" color="fg.muted" mt="1">
                            {locale === 'hi' ? 'कार्य पूर्ण' : 'Completed'}
                          </Text>
                        </Box>
                        <Box layerStyle="citizenGreenTile" textAlign="center">
                          <Text fontSize="xl" fontWeight="bold" color="action.primary">
                            {String(inProgressCount).padStart(2, '0')}
                          </Text>
                          <Text textStyle="caption" color="fg.muted" mt="1">
                            {locale === 'hi' ? 'कार्य प्रगति पर' : 'In Progress'}
                          </Text>
                        </Box>
                        <Box layerStyle="citizenGreenTile" textAlign="center">
                          <Text fontSize="xl" fontWeight="bold" color="action.primary">
                            {String(plannedCount).padStart(2, '0')}
                          </Text>
                          <Text textStyle="caption" color="fg.muted" mt="1">
                            {locale === 'hi' ? 'स्वीकृत / प्रक्रियाधीन' : 'Planned'}
                          </Text>
                        </Box>
                      </SimpleGrid>
                    </Stack>
                  </BaseCard>

                  {decisions.length > 0 ? (
                    <Stack gap="3">
                      <Text as="h3" textStyle="heading4">
                        {locale === 'hi' ? 'पारित प्रस्ताव एवं कार्य' : 'Passed Proposals & Works'}
                      </Text>
                      {decisions.map((dec, idx) => {
                        const progress =
                          dec.status === 'COMPLETED' ? 100 : dec.status === 'IN_PROGRESS' ? 65 : 20;
                        const statusPill =
                          dec.status === 'COMPLETED'
                            ? CITIZEN_PASTEL_BADGES.green
                            : dec.status === 'IN_PROGRESS'
                              ? CITIZEN_PASTEL_BADGES.orange
                              : CITIZEN_PASTEL_BADGES.blue;

                        return (
                          <BaseCard key={dec.id}>
                            <Stack gap="2.5">
                              <HStack gap="2" flexWrap="wrap">
                                <Badge variant="outline" size="sm">
                                  {locale === 'hi'
                                    ? `प्रस्ताव #${String(idx + 1).padStart(2, '0')}`
                                    : `Resolution #${String(idx + 1).padStart(2, '0')}`}
                                </Badge>
                                <Badge
                                  bg={statusPill.bg}
                                  color={statusPill.color}
                                  size="sm"
                                  borderRadius="full"
                                  px="2.5"
                                >
                                  {dec.status}
                                </Badge>
                              </HStack>

                              <Text textStyle="label" fontWeight="bold">
                                {dec.summary[locale]}
                              </Text>
                              <Text textStyle="caption" color="fg.muted">
                                {dec.owner[locale]}
                              </Text>

                              <Box
                                w="full"
                                h="2"
                                bg="bg.subtle"
                                borderRadius="full"
                                overflow="hidden"
                              >
                                <Box
                                  h="full"
                                  w={`${progress}%`}
                                  bg="action.primary"
                                  borderRadius="full"
                                />
                              </Box>
                              <Text fontSize="xs" color="fg.muted">
                                {progress}% {locale === 'hi' ? 'प्रगति' : 'Progress'}
                              </Text>
                            </Stack>
                          </BaseCard>
                        );
                      })}
                    </Stack>
                  ) : null}

                  {meeting.minutesUrl ? (
                    <LazyDocumentViewer
                      url={meeting.minutesUrl}
                      title={tGram('minutesLabel')}
                      type="PDF"
                      fileName="gram-sabha-minutes.pdf"
                    />
                  ) : null}
                </Stack>
              );
            })}
          </Stack>
        )}

        <HStack
          bg="citizen.infoBg"
          color="citizen.infoFg"
          borderWidth="1px"
          borderColor="citizen.infoBorder"
          borderRadius="lg"
          px="4"
          py="3"
          gap="2.5"
        >
          <Info size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
          <Text fontSize="xs" fontWeight="medium">
            {locale === 'hi'
              ? 'ज़मीनी स्थिति अलग होने पर नागरिक शिकायत पोर्टल पर दर्ज करें।'
              : 'If on-ground status differs from published progress, submit feedback via Complaints.'}
          </Text>
        </HStack>
      </Stack>
    </ResponsiveContainer>
  );
}
