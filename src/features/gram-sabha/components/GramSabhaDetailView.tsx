import { Badge, Box, Flex, HStack, SimpleGrid, Stack, Text } from '@chakra-ui/react';
import { useQuery } from '@tanstack/react-query';
import { LuArrowLeft, LuCircleCheck, LuMessageSquarePlus, LuUsers } from 'react-icons/lu';
import { LazyDocumentViewer } from '@/features/citizen-shared';
import { useLocale, useTranslations } from '@/i18n/I18nContext';
import { BaseCard } from '@/components/cards/base-card';
import { PageHero } from '@/components/common/PageHero';
import { GramSabhaMeetingIllustration } from '@/components/common/ModuleIllustrations';
import { ResponsiveContainer } from '@/components/common/responsive-container';
import { StatusBadge } from '@/components/data-display/status-badge';
import { AppAlert } from '@/components/feedback/alert';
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
  const isCompleted = meeting.status === 'COMPLETED';
  const hasPublishedMinutes =
    meeting.isMinutesPublished !== false && Boolean(meeting.minutesSummary || meeting.minutesUrl);
  const showQuorumStatus = meeting.quorumMet === true || meeting.quorumMet === false;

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
            !isCompleted ? (
              <AppLinkButton
                href={ROUTES.CITIZEN.GRAM_SABHA_SUGGESTION(meeting.id)}
                variant="primary"
                size="sm"
                startIcon={<LuMessageSquarePlus size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} />}
              >
                {locale === 'hi' ? 'सुझाव भेजें' : 'Send Suggestion'}
              </AppLinkButton>
            ) : (
              <AppLinkButton
                href={ROUTES.CITIZEN.GRAM_SABHA}
                variant="outline"
                size="sm"
                startIcon={<LuArrowLeft size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} />}
              >
                {locale === 'hi' ? 'सभी बैठकें' : 'Back to Meetings'}
              </AppLinkButton>
            )
          }
        />

        <GramSabhaSubNav activeTab={isCompleted ? 'decisions' : 'upcoming'} meetingId={meeting.id} />

        {/* Overview, IST time, and optional Aggregate Attendance / Known Quorum */}
        <BaseCard>
          <Stack gap="4">
            <HStack gap="2" flexWrap="wrap">
              <StatusBadge
                variant={isCompleted ? 'success' : 'warning'}
                label={
                  isCompleted
                    ? locale === 'hi'
                      ? 'संपन्न बैठक'
                      : 'Completed Session'
                    : locale === 'hi'
                      ? 'आगामी बैठक'
                      : 'Upcoming Session'
                }
                showDot
              />
              {meeting.meetingType ? (
                <Badge bg={CITIZEN_PASTEL_BADGES.purple.bg} color={CITIZEN_PASTEL_BADGES.purple.color}>
                  {meeting.meetingType[locale]}
                </Badge>
              ) : null}
              {showQuorumStatus ? (
                <StatusBadge
                  variant={meeting.quorumMet ? 'success' : 'warning'}
                  label={
                    meeting.quorumMet
                      ? locale === 'hi'
                        ? 'कोरम पूर्ण (सत्यापित)'
                        : 'Quorum Met'
                      : locale === 'hi'
                        ? 'कोरम अपूर्ण'
                        : 'Quorum Not Met'
                  }
                />
              ) : null}
            </HStack>

            {meeting.description ? (
              <Text textStyle="bodyMedium" color="fg.default">
                {meeting.description[locale]}
              </Text>
            ) : null}

            <SimpleGrid columns={{ base: 1, sm: 3 }} gap={{ base: 2.5, md: 3.5 }}>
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
                  {formatTime(meeting.scheduledAt, { locale })} IST
                </Text>
                <Text textStyle="caption" color="fg.muted" mt="1">
                  {locale === 'hi' ? 'समय (Asia/Kolkata)' : 'Time (Asia/Kolkata)'}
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

            {isCompleted && typeof meeting.attendanceCount === 'number' ? (
              <HStack
                p="3"
                borderRadius="md"
                bg="#F6FAFD"
                borderWidth="1px"
                borderColor="#D7E1EB"
                gap="2.5"
              >
                <LuUsers size={18} color="#075A95" />
                <Text textStyle="bodySmall" fontWeight="semibold">
                  {locale === 'hi'
                    ? `सकल उपस्थिति संख्या: ${meeting.attendanceCount} नागरिक`
                    : `Published Aggregate Attendance: ${meeting.attendanceCount} citizens`}
                </Text>
              </HStack>
            ) : null}
          </Stack>
        </BaseCard>

        {/* Published Agenda */}
        <BaseCard>
          <Stack gap="4">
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

        {/* Completed Meeting Specific Sections: Published Minutes & Resolutions/Voting */}
        {isCompleted ? (
          <Stack gap="4">
            {hasPublishedMinutes && meeting.minutesSummary ? (
              <BaseCard>
                <Stack gap="3">
                  <Text as="h2" textStyle="heading4">
                    {locale === 'hi' ? 'प्रकाशित बैठक कार्यवृत्त' : 'Published Meeting Minutes'}
                  </Text>
                  <Text textStyle="bodyMedium">{meeting.minutesSummary[locale]}</Text>
                </Stack>
              </BaseCard>
            ) : (
              <AppAlert
                status="info"
                title={locale === 'hi' ? 'कार्यवृत्त प्रकाशन स्थिति' : 'Minutes Publication Status'}
                description={
                  locale === 'hi'
                    ? 'इस बैठक का आधिकारिक कार्यवृत्त अभी सार्वजनिक रूप से प्रकाशित नहीं किया गया है।'
                    : 'Official minutes for this completed session have not been published yet.'
                }
              />
            )}

            {meeting.resolutions && meeting.resolutions.length > 0 ? (
              <BaseCard>
                <Stack gap="4">
                  <Text as="h2" textStyle="heading4">
                    {locale === 'hi' ? 'पारित प्रस्ताव एवं मतदान परिणाम' : 'Published Resolutions & Voting Results'}
                  </Text>
                  <Stack gap="3">
                    {meeting.resolutions.map((res) => (
                      <Box
                        key={res.id}
                        p="3.5"
                        borderRadius="md"
                        borderWidth="1px"
                        borderColor="border.default"
                        bg="#F6FAFD"
                      >
                        <Stack gap="2">
                          <HStack justifyContent="space-between" flexWrap="wrap" gap="2">
                            <HStack gap="2">
                              <LuCircleCheck size={16} color="#19663D" />
                              <Text textStyle="label" fontWeight="bold">
                                {res.title[locale]}
                              </Text>
                            </HStack>
                            <StatusBadge
                              variant={res.status === 'PASSED' ? 'success' : 'warning'}
                              label={
                                res.status === 'PASSED'
                                  ? locale === 'hi'
                                    ? 'पारित'
                                    : 'Passed'
                                  : locale === 'hi'
                                    ? 'स्थगित'
                                    : 'Deferred'
                              }
                            />
                          </HStack>
                          <Text textStyle="bodySmall" color="fg.muted">
                            {res.summary[locale]}
                          </Text>
                          {res.votesFor !== undefined ? (
                            <HStack gap="3" flexWrap="wrap" pt="1">
                              <Badge bg="#E4F6EB" color="#19663D">
                                {locale === 'hi' ? 'पक्ष में:' : 'For:'} {res.votesFor}
                              </Badge>
                              <Badge bg="#FEE2E2" color="#B91C1C">
                                {locale === 'hi' ? 'विपक्ष में:' : 'Against:'} {res.votesAgainst ?? 0}
                              </Badge>
                              <Badge bg="#F1F5F9" color="#475569">
                                {locale === 'hi' ? 'तटस्थ:' : 'Abstained:'} {res.abstained ?? 0}
                              </Badge>
                            </HStack>
                          ) : null}
                        </Stack>
                      </Box>
                    ))}
                  </Stack>
                </Stack>
              </BaseCard>
            ) : null}

            {meeting.photos && meeting.photos.length > 0 ? (
              <BaseCard>
                <Stack gap="3">
                  <Text as="h2" textStyle="heading4">
                    {locale === 'hi' ? 'प्रकाशित बैठक छायाचित्र' : 'Published Meeting Photos'}
                  </Text>
                  <SimpleGrid columns={{ base: 1, md: 2 }} gap="3">
                    {meeting.photos.map((photo) => (
                      <Box
                        key={photo.id}
                        borderRadius="md"
                        borderWidth="1px"
                        borderColor="border.default"
                        overflow="hidden"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={photo.url}
                          alt={photo.caption[locale]}
                          style={{ width: '100%', height: 'auto', maxHeight: '240px', objectFit: 'cover' }}
                        />
                        <Box p="2.5">
                          <Text textStyle="caption" color="fg.muted">
                            {photo.caption[locale]}
                          </Text>
                        </Box>
                      </Box>
                    ))}
                  </SimpleGrid>
                </Stack>
              </BaseCard>
            ) : null}
          </Stack>
        ) : (
          /* Upcoming Meeting Citizen Suggestions Section */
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
                        <Text textStyle="caption" color="fg.muted">
                          {sug.referenceId}
                        </Text>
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
        )}

        {/* Public Documents (only agenda / published docs) */}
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

        <Box alignSelf="flex-start">
          <AppLinkButton
            href={ROUTES.CITIZEN.GRAM_SABHA}
            variant="outline"
            size="sm"
            startIcon={<LuArrowLeft size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} />}
          >
            {locale === 'hi' ? 'ग्राम सभा सूची पर वापस जाएं' : 'Back to Gram Sabha Meetings'}
          </AppLinkButton>
        </Box>
      </Stack>
    </ResponsiveContainer>
  );
}
