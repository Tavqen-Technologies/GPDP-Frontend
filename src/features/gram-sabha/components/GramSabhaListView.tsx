'use client';

import { Badge, Box, Flex, HStack, SimpleGrid, Stack, Text } from '@chakra-ui/react';
import { useQuery } from '@tanstack/react-query';
import { FileText, History, MessageSquarePlus, Share2 } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { BaseCard } from '@/components/cards/base-card';
import { PageHero } from '@/components/common/PageHero';
import { GramSabhaMeetingIllustration } from '@/components/common/ModuleIllustrations';
import { ResponsiveContainer } from '@/components/common/responsive-container';
import { EmptyState } from '@/components/feedback/empty-state';
import { ErrorState } from '@/components/feedback/error-state';
import { CardSkeleton } from '@/components/feedback/skeletons';
import { AppButton, AppLinkButton } from '@/components/ui/button';
import { ROUTES } from '@/config/routes.config';
import { shareOrCopyLink } from '@/features/citizen-shared';
import { QUERY_KEYS } from '@/lib/query-keys';
import { useMocksReady } from '@/mocks/MockProvider';
import { CITIZEN_PASTEL_BADGES, ICON_SIZES, ICON_STROKE_WIDTH } from '@/theme';
import type { AppLocale } from '@/types';
import { formatDate, formatTime } from '@/utils/format-date';
import { gramSabhaService } from '../services/gram-sabha.service';
import { GramSabhaSubNav } from './GramSabhaSubNav';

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
  const firstMeetingId = upcoming[0]?.id ?? 'mtg-401';

  return (
    <ResponsiveContainer>
      <Stack gap="5">
        <PageHero
          title={tGram('title')}
          subtitle={
            locale === 'hi'
              ? 'आगामी ग्राम सभा बैठकें, नागरिक सुझाव और पिछले निर्णय एक स्थान पर देखें।'
              : 'Upcoming Gram Sabha meetings, citizen suggestions, and published resolutions.'
          }
          iconKey="gramSabha"
          gradient="linear-gradient(120deg, #EDE9FE, #FCE7F3, #F5F3FF)"
          illustration={<GramSabhaMeetingIllustration />}
          breadcrumb={[
            { label: tNav('home'), href: ROUTES.CITIZEN.ROOT },
            { label: tGram('title') },
          ]}
          primaryAction={
            <AppLinkButton
              href={ROUTES.CITIZEN.GRAM_SABHA_DECISIONS}
              size="sm"
              variant="outline"
              startIcon={<History size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} />}
            >
              {tGram('previousDecisionsLink')}
            </AppLinkButton>
          }
        />

        <GramSabhaSubNav activeTab="upcoming" meetingId={firstMeetingId} />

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
          <Stack gap="5">
            {upcoming.map((meeting) => (
              <Stack key={meeting.id} gap="5">
                {/* Upcoming Meeting Summary Card (PDF Pages 09 & 22) */}
                <BaseCard>
                  <Stack gap="4">
                    <Flex
                      justifyContent="space-between"
                      alignItems="center"
                      flexWrap="wrap"
                      gap="2"
                    >
                      <HStack gap="2.5" flexWrap="wrap">
                        <Badge
                          bg={CITIZEN_PASTEL_BADGES.orange.bg}
                          color={CITIZEN_PASTEL_BADGES.orange.color}
                          size="sm"
                          borderRadius="full"
                          px="2.5"
                        >
                          {tCommon('upcoming')}
                        </Badge>
                        <AppButton
                          size="sm"
                          variant="ghost"
                          startIcon={<Share2 size={14} strokeWidth={ICON_STROKE_WIDTH} />}
                          onClick={() =>
                            void shareOrCopyLink({
                              title: meeting.title[locale],
                              path: ROUTES.CITIZEN.GRAM_SABHA_DETAIL(meeting.id),
                              copiedMessage: tCommon('linkCopied'),
                            })
                          }
                        >
                          {locale === 'hi' ? 'निमंत्रण साझा करें' : 'Share Invite'}
                        </AppButton>
                      </HStack>
                    </Flex>

                    <Stack gap="1">
                      <Text as="h2" textStyle="heading3">
                        {meeting.title[locale]}
                      </Text>
                      <Text textStyle="bodySmall" color="fg.muted">
                        {locale === 'hi'
                          ? 'सभी ग्रामीण नागरिकों के लिए खुली बैठक।'
                          : 'Open public Gram Sabha session for all village residents.'}
                      </Text>
                    </Stack>

                    {/* 3 Soft Green Tiles: Date | Time | Venue */}
                    <SimpleGrid columns={{ base: 3, md: 3 }} gap={{ base: 2.5, md: 3.5 }}>
                      <Box layerStyle="citizenGreenTile" textAlign="center">
                        <Text
                          fontSize={{ base: 'sm', md: 'lg' }}
                          fontWeight="bold"
                          color="action.primary"
                        >
                          {formatDate(meeting.scheduledAt, { locale })}
                        </Text>
                        <Text textStyle="caption" color="fg.muted" mt="1">
                          {tCommon('date')}
                        </Text>
                      </Box>

                      <Box layerStyle="citizenGreenTile" textAlign="center">
                        <Text
                          fontSize={{ base: 'sm', md: 'lg' }}
                          fontWeight="bold"
                          color="action.primary"
                        >
                          {formatTime(meeting.scheduledAt, { locale })}
                        </Text>
                        <Text textStyle="caption" color="fg.muted" mt="1">
                          {locale === 'hi' ? 'समय' : 'Time'}
                        </Text>
                      </Box>

                      <Box layerStyle="citizenGreenTile" textAlign="center">
                        <Text
                          fontSize={{ base: 'xs', md: 'md' }}
                          fontWeight="bold"
                          color="action.primary"
                        >
                          {meeting.venue[locale]}
                        </Text>
                        <Text textStyle="caption" color="fg.muted" mt="1">
                          {tGram('venue')}
                        </Text>
                      </Box>
                    </SimpleGrid>
                  </Stack>
                </BaseCard>

                {/* Numbered Agenda List Card (PDF Pages 09 & 22) */}
                <Stack gap="3">
                  <Text as="h3" textStyle="heading3">
                    {tGram('agendaTitle')}
                  </Text>
                  <BaseCard>
                    <Stack gap="3">
                      {meeting.agendaItems.map((agendaItem, idx) => (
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
                            {agendaItem[locale]}
                          </Text>
                        </HStack>
                      ))}

                      <HStack gap="3" flexWrap="wrap" pt="2">
                        <AppLinkButton
                          href={ROUTES.CITIZEN.GRAM_SABHA_DETAIL(meeting.id)}
                          size="sm"
                          variant="outline"
                          startIcon={
                            <FileText size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} />
                          }
                        >
                          {tCommon('readMore')}
                        </AppLinkButton>
                        <AppLinkButton
                          href={ROUTES.CITIZEN.GRAM_SABHA_SUGGESTION(meeting.id)}
                          size="sm"
                          variant="primary"
                          startIcon={
                            <MessageSquarePlus
                              size={ICON_SIZES.sm}
                              strokeWidth={ICON_STROKE_WIDTH}
                            />
                          }
                        >
                          {locale === 'hi' ? 'अपना सुझाव भेजें' : 'Send Suggestion'}
                        </AppLinkButton>
                      </HStack>
                    </Stack>
                  </BaseCard>
                </Stack>
              </Stack>
            ))}

            <BaseCard>
              <Flex justifyContent="space-between" alignItems="center" flexWrap="wrap" gap="3">
                <HStack gap="2">
                  <Badge bg="citizen.pastelGreenBg" color="citizen.pastelGreenFg" size="sm">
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
              </Flex>
            </BaseCard>
          </Stack>
        )}
      </Stack>
    </ResponsiveContainer>
  );
}
