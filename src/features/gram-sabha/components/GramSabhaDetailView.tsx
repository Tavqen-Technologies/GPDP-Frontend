'use client';

import { Badge, Box, Flex, HStack, SimpleGrid, Stack, Text } from '@chakra-ui/react';
import { useQuery } from '@tanstack/react-query';
import { MessageSquarePlus } from 'lucide-react';
import dynamic from 'next/dynamic';
import { useLocale, useTranslations } from 'next-intl';
import { BaseCard } from '@/components/cards/base-card';
import { PageHero } from '@/components/common/PageHero';
import { GramSabhaMeetingIllustration } from '@/components/common/ModuleIllustrations';
import { ResponsiveContainer } from '@/components/common/responsive-container';
import { ErrorState } from '@/components/feedback/error-state';
import { PageLoader } from '@/components/feedback/page-loader';
import { CardSkeleton } from '@/components/feedback/skeletons';
import { AppLinkButton } from '@/components/ui/button';
import { ROUTES } from '@/config/routes.config';
import { QUERY_KEYS } from '@/lib/query-keys';
import { useMocksReady } from '@/mocks/MockProvider';
import { CITIZEN_PASTEL_BADGES, ICON_SIZES, ICON_STROKE_WIDTH } from '@/theme';
import type { AppLocale } from '@/types';
import { formatDate, formatTime } from '@/utils/format-date';
import { gramSabhaService } from '../services/gram-sabha.service';
import { GramSabhaSubNav } from './GramSabhaSubNav';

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
        <PageHero
          compact
          title={meeting.title[locale]}
          subtitle={meeting.venue[locale]}
          iconKey="gramSabha"
          gradient="linear-gradient(120deg, #EDE9FE, #FCE7F3, #F5F3FF)"
          illustration={<GramSabhaMeetingIllustration />}
          breadcrumb={[
            { label: tNav('home'), href: ROUTES.CITIZEN.ROOT },
            { label: tGram('title'), href: ROUTES.CITIZEN.GRAM_SABHA },
            { label: meeting.title[locale] },
          ]}
          backButton={{ label: tCommon('back'), fallbackHref: ROUTES.CITIZEN.GRAM_SABHA }}
          primaryAction={
            <AppLinkButton
              href={ROUTES.CITIZEN.GRAM_SABHA_SUGGESTION(meeting.id)}
              variant="primary"
              size="sm"
              startIcon={<MessageSquarePlus size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} />}
            >
              {locale === 'hi' ? 'सुझाव भेजें' : 'Send Suggestion'}
            </AppLinkButton>
          }
        />

        <GramSabhaSubNav activeTab="upcoming" meetingId={meeting.id} />

        <BaseCard>
          <Stack gap="4">
            <SimpleGrid columns={{ base: 3, md: 3 }} gap={{ base: 2.5, md: 3.5 }}>
              <Box layerStyle="citizenGreenTile" textAlign="center">
                <Text fontSize={{ base: 'sm', md: 'lg' }} fontWeight="bold" color="action.primary">
                  {formatDate(meeting.scheduledAt, { locale })}
                </Text>
                <Text textStyle="caption" color="fg.muted" mt="1">
                  {tCommon('date')}
                </Text>
              </Box>
              <Box layerStyle="citizenGreenTile" textAlign="center">
                <Text fontSize={{ base: 'sm', md: 'lg' }} fontWeight="bold" color="action.primary">
                  {formatTime(meeting.scheduledAt, { locale })}
                </Text>
                <Text textStyle="caption" color="fg.muted" mt="1">
                  {locale === 'hi' ? 'समय' : 'Time'}
                </Text>
              </Box>
              <Box layerStyle="citizenGreenTile" textAlign="center">
                <Text fontSize={{ base: 'xs', md: 'md' }} fontWeight="bold" color="action.primary">
                  {meeting.venue[locale]}
                </Text>
                <Text textStyle="caption" color="fg.muted" mt="1">
                  {tGram('venue')}
                </Text>
              </Box>
            </SimpleGrid>

            <Text as="h2" textStyle="heading4">
              {tGram('agendaTitle')}
            </Text>
            <Text textStyle="bodyMedium">{meeting.agenda[locale]}</Text>

            <Stack gap="2.5">
              {meeting.agendaItems.map((item, idx) => (
                <HStack
                  key={idx}
                  p="3"
                  borderRadius="md"
                  borderWidth="1px"
                  borderColor="border.default"
                  gap="3"
                  alignItems="flex-start"
                >
                  <Flex
                    w="8"
                    h="8"
                    borderRadius="md"
                    bg={CITIZEN_PASTEL_BADGES.blue.bg}
                    color={CITIZEN_PASTEL_BADGES.blue.color}
                    fontSize="xs"
                    fontWeight="bold"
                    alignItems="center"
                    justifyContent="center"
                    flexShrink={0}
                  >
                    {String(idx + 1).padStart(2, '0')}
                  </Flex>
                  <Text textStyle="bodySmall" fontWeight="medium" pt="1">
                    {item[locale]}
                  </Text>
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
              <Badge bg="citizen.pastelGreenBg" color="citizen.pastelGreenFg" size="sm">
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
                  <Box
                    key={sug.id}
                    p="3"
                    borderRadius="md"
                    bg="bg.surface"
                    borderWidth="1px"
                    borderColor="border.default"
                  >
                    <HStack justifyContent="space-between" mb="1" flexWrap="wrap">
                      <Text textStyle="label" fontWeight="semibold">
                        {sug.topic} ({tCommon('ward')} {sug.wardNumber})
                      </Text>
                      <Badge variant="outline" size="sm">
                        {sug.referenceId}
                      </Badge>
                    </HStack>
                    <Text textStyle="bodySmall" color="fg.muted">
                      {sug.suggestion}
                    </Text>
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
