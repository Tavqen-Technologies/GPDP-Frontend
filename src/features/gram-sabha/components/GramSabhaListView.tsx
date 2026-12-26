import { Badge, Box, Flex, HStack, SimpleGrid, Stack, Text } from '@chakra-ui/react';
import { useQuery } from '@tanstack/react-query';
import {
  LuCalendar,
  LuClock,
  LuFileText,
  LuHistory,
  LuMapPin,
  LuMessageSquarePlus,
  LuShare2,
  LuSparkles,
  LuUsers,
} from 'react-icons/lu';
import { useLocale, useTranslations } from '@/i18n/I18nContext';
import { useMemo, useState } from 'react';
import { CitizenPageHero } from '@/components/common/CitizenPageHero';
import { ResponsiveContainer } from '@/components/common/responsive-container';
import { Pagination } from '@/components/data-display/pagination';
import { SearchBar } from '@/components/data-display/search-bar';
import { StatusBadge } from '@/components/data-display/status-badge';
import { EmptyState } from '@/components/feedback/empty-state';
import { ErrorState } from '@/components/feedback/error-state';
import { CardSkeleton } from '@/components/feedback/skeletons';
import { DateField } from '@/components/forms/date-field';
import { SwitchField } from '@/components/forms/switch-field';
import { AppButton, AppLinkButton } from '@/components/ui/button';
import { ROUTES } from '@/config/routes.config';
import { shareOrCopyLink } from '@/features/citizen-shared';
import { useDebounce } from '@/hooks';
import { QUERY_KEYS } from '@/lib/query-keys';
import { useMocksReady } from '@/mocks/MockProvider';
import { CITIZEN_PASTEL_BADGES, ICON_SIZES, ICON_STROKE_WIDTH } from '@/theme';
import type { AppLocale } from '@/types';
import { formatDate, formatTime } from '@/utils/format-date';
import { gramSabhaService } from '../services/gram-sabha.service';
import { GramSabhaSubNav } from './GramSabhaSubNav';

type SabhaTab = 'UPCOMING' | 'PREVIOUS' | 'RECORDS';

const CARD_STYLE = {
  bg: '#FFFFFF',
  borderRadius: '12px',
  borderWidth: '1px',
  borderColor: '#E2E8F0',
  boxShadow: '0 2px 8px rgba(18, 54, 91, 0.04)',
} as const;

export function GramSabhaListView() {
  const locale = useLocale() as AppLocale;
  const tCommon = useTranslations('common');
  const tNav = useTranslations('navigation');
  const tGram = useTranslations('gramSabha');
  const tErrors = useTranslations('errors');

  const mocksReady = useMocksReady();
  const [activeSection, setActiveSection] = useState<SabhaTab>('UPCOMING');
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search.trim(), 250);
  const [fromDate, setFromDate] = useState('');
  const [upcomingOnlyFilter, setUpcomingOnlyFilter] = useState(false);
  const [page, setPage] = useState(1);

  const meetingsQuery = useQuery({
    queryKey: QUERY_KEYS.public.gramSabha({ page: 1, limit: 50 }),
    queryFn: () => gramSabhaService.list({ page: 1, limit: 50 }),
    enabled: mocksReady,
  });

  const allItems = useMemo(
    () => meetingsQuery.data?.data.items ?? [],
    [meetingsQuery.data?.data.items],
  );

  // Identify nearest upcoming meeting chronologically
  const nearestUpcomingId = useMemo(() => {
    const upcomingSorted = allItems
      .filter((m) => m.status !== 'COMPLETED')
      .sort((a, b) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime());
    return upcomingSorted[0]?.id ?? null;
  }, [allItems]);

  const filteredItems = useMemo(() => {
    const q = debouncedSearch.toLowerCase();
    return allItems.filter((m) => {
      if (upcomingOnlyFilter && m.status === 'COMPLETED') return false;
      if (activeSection === 'UPCOMING' && m.status === 'COMPLETED') return false;
      if (activeSection === 'PREVIOUS' && m.status !== 'COMPLETED') return false;
      if (activeSection === 'RECORDS' && m.documents.length === 0 && m.isMinutesPublished === false) {
        return false;
      }
      if (fromDate && m.scheduledAt.slice(0, 10) < fromDate) return false;
      if (!q) return true;
      return `${m.title.hi} ${m.title.en} ${m.agenda.hi} ${m.agenda.en} ${m.venue.hi} ${m.venue.en}`
        .toLowerCase()
        .includes(q);
    });
  }, [allItems, activeSection, upcomingOnlyFilter, fromDate, debouncedSearch]);

  const pageSize = 4;
  const pagedItems = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filteredItems.slice(start, start + pageSize);
  }, [filteredItems, page]);

  const firstMeetingId = nearestUpcomingId ?? 'mtg-401';

  return (
    <Box w="full" bg="#FAF9F3">
      <CitizenPageHero
        title={tGram('title')}
        subtitle={
          locale === 'hi'
            ? 'आगामी ग्राम सभा बैठकें, नागरिक सुझाव और प्रकाशित कार्यवृत्त एवं प्रस्ताव देखें (समय क्षेत्र: IST)।'
            : 'Upcoming Gram Sabha meetings, previous sessions, and published public records (Timezone: Asia/Kolkata).'
        }
        icon={<LuUsers size={24} strokeWidth={ICON_STROKE_WIDTH} />}
        iconBg="#E9F5EC"
        iconColor="#27833B"
        imageSrc="/images/carousel/gram-sabha.webp"
        imageConfig={{
          objectFit: 'cover',
          objectPosition: 'center',
        }}
        imageAlt={
          locale === 'hi'
            ? 'ग्राम सभा बैठक सामुदायिक दृश्य'
            : 'Gram Sabha meeting community illustration'
        }
        breadcrumb={[
          { label: tNav('home'), href: ROUTES.CITIZEN.ROOT },
          { label: tGram('title') },
        ]}
        actions={
          <AppLinkButton
            href={ROUTES.CITIZEN.GRAM_SABHA_DECISIONS}
            size="sm"
            variant="outline"
            startIcon={<LuHistory size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} />}
          >
            {tGram('previousDecisionsLink')}
          </AppLinkButton>
        }
      />

      <ResponsiveContainer py={{ base: 4, md: 5 }}>
        <Stack gap="5">
          <GramSabhaSubNav activeTab="upcoming" meetingId={firstMeetingId} />

          {/* Section Tabs + Search & Date Filters */}
          <Box {...CARD_STYLE} p={{ base: '4', md: '5' }}>
            <Stack gap="4">
              <HStack gap="2" flexWrap="wrap" role="tablist" aria-label="Gram Sabha Categories">
                {(
                  [
                    { id: 'UPCOMING', hi: 'आगामी बैठकें', en: 'Upcoming Meetings' },
                    { id: 'PREVIOUS', hi: 'पिछली बैठकें', en: 'Previous Meetings' },
                    { id: 'RECORDS', hi: 'प्रकाशित बैठक अभिलेख', en: 'Published Meeting Records' },
                  ] as const
                ).map((tab) => (
                  <AppButton
                    key={tab.id}
                    size="sm"
                    variant={activeSection === tab.id ? 'primary' : 'outline'}
                    onClick={() => {
                      setActiveSection(tab.id);
                      setPage(1);
                    }}
                  >
                    {tab[locale]}
                  </AppButton>
                ))}
              </HStack>

              <SimpleGrid columns={{ base: 1, md: 3 }} gap="3" alignItems="end">
                <SearchBar
                  label={tCommon('search')}
                  placeholder={
                    locale === 'hi'
                      ? 'बैठक शीर्षक या कार्यसूची खोजें...'
                      : 'Search meetings or agenda...'
                  }
                  value={search}
                  onChange={(next) => {
                    setSearch(next);
                    setPage(1);
                  }}
                />
                <DateField
                  name="sabhaDateFilter"
                  label={locale === 'hi' ? 'दिनांक से' : 'From Date'}
                  value={fromDate}
                  onChange={(e) => {
                    setFromDate(e.target.value);
                    setPage(1);
                  }}
                />
                <SwitchField
                  name="upcomingOnlySwitch"
                  label={locale === 'hi' ? 'केवल आगामी बैठकें दिखाएं' : 'Upcoming Meetings Only'}
                  checked={upcomingOnlyFilter}
                  onCheckedChange={(checked) => {
                    setUpcomingOnlyFilter(checked);
                    if (checked) setActiveSection('UPCOMING');
                    setPage(1);
                  }}
                />
              </SimpleGrid>
            </Stack>
          </Box>

          {!mocksReady || meetingsQuery.isLoading ? (
            <CardSkeleton count={2} />
          ) : meetingsQuery.isError ? (
            <ErrorState
              title={tErrors('genericTitle')}
              description={tErrors('genericDescription')}
              retryLabel={tCommon('retry')}
              onRetry={() => void meetingsQuery.refetch()}
            />
          ) : pagedItems.length === 0 ? (
            <EmptyState
              title={tGram('noMeetings')}
              description={
                locale === 'hi'
                  ? 'चयनित फ़िल्टर के अनुसार कोई प्रकाशित बैठक नहीं मिली।'
                  : 'No published Gram Sabha meetings match the current filters.'
              }
            />
          ) : (
            <Stack gap="4">
              {pagedItems.map((meeting) => {
                const isNearest = meeting.id === nearestUpcomingId;
                const isUpcoming = meeting.status !== 'COMPLETED';
                return (
                  <Box
                    key={meeting.id}
                    {...CARD_STYLE}
                    borderColor={isNearest ? '#12365B' : '#E2E8F0'}
                    borderLeftWidth={isNearest ? '4px' : '1px'}
                    borderLeftColor={isNearest ? '#E87919' : '#E2E8F0'}
                    p={{ base: '4', md: '5' }}
                    transition="box-shadow 160ms ease"
                    _hover={{ boxShadow: '0 8px 20px rgba(18, 54, 91, 0.08)' }}
                  >
                    <Stack gap="4">
                      <Flex
                        justifyContent="space-between"
                        alignItems="center"
                        flexWrap="wrap"
                        gap="2"
                      >
                        <HStack gap="2" flexWrap="wrap">
                          {isNearest ? (
                            <Badge
                              bg="#12365B"
                              color="#FFFFFF"
                              size="sm"
                              borderRadius="full"
                              px="3"
                              py="0.5"
                            >
                              <HStack gap="1">
                                <LuSparkles size={12} aria-hidden="true" />
                                <Text as="span">
                                  {locale === 'hi' ? 'निकटतम आगामी बैठक' : 'Nearest Upcoming'}
                                </Text>
                              </HStack>
                            </Badge>
                          ) : null}
                          <StatusBadge
                            variant={isUpcoming ? 'warning' : 'success'}
                            label={
                              isUpcoming
                                ? locale === 'hi'
                                  ? 'आगामी'
                                  : 'Upcoming'
                                : locale === 'hi'
                                  ? 'संपन्न'
                                  : 'Completed'
                            }
                            showDot
                          />
                          {meeting.meetingType ? (
                            <Badge
                              bg={CITIZEN_PASTEL_BADGES.purple.bg}
                              color={CITIZEN_PASTEL_BADGES.purple.color}
                              size="sm"
                              borderRadius="full"
                              px="2.5"
                            >
                              {meeting.meetingType[locale]}
                            </Badge>
                          ) : null}
                        </HStack>

                        <AppButton
                          size="sm"
                          variant="ghost"
                          startIcon={<LuShare2 size={14} strokeWidth={ICON_STROKE_WIDTH} />}
                          onClick={() =>
                            void shareOrCopyLink({
                              title: meeting.title[locale],
                              path: ROUTES.CITIZEN.GRAM_SABHA_DETAIL(meeting.id),
                              copiedMessage: tCommon('linkCopied'),
                            })
                          }
                        >
                          {tCommon('share')}
                        </AppButton>
                      </Flex>

                      <Stack gap="1.5">
                        <Text
                          as="h2"
                          fontSize={{ base: '1.0625rem', md: '1.1875rem' }}
                          fontWeight="700"
                          color="#12365B"
                        >
                          {meeting.title[locale]}
                        </Text>
                        <Text fontSize="0.875rem" color="#475569" lineHeight="1.55">
                          {meeting.agenda[locale]}
                        </Text>
                      </Stack>

                      {/* Three Light-Green Information Boxes (Date, Time IST, Venue) */}
                      <SimpleGrid columns={{ base: 1, sm: 3 }} gap="3">
                        <HStack
                          bg="#E9F5EC"
                          borderWidth="1px"
                          borderColor="#C6E6CE"
                          borderRadius="10px"
                          p="3"
                          gap="2.5"
                        >
                          <LuCalendar size={18} color="#27833B" aria-hidden="true" />
                          <Stack gap="0">
                            <Text fontSize="0.875rem" fontWeight="700" color="#12365B">
                              {formatDate(meeting.scheduledAt, { locale })}
                            </Text>
                            <Text fontSize="0.75rem" color="#475569">
                              {tCommon('date')}
                            </Text>
                          </Stack>
                        </HStack>

                        <HStack
                          bg="#E9F5EC"
                          borderWidth="1px"
                          borderColor="#C6E6CE"
                          borderRadius="10px"
                          p="3"
                          gap="2.5"
                        >
                          <LuClock size={18} color="#27833B" aria-hidden="true" />
                          <Stack gap="0">
                            <Text fontSize="0.875rem" fontWeight="700" color="#12365B">
                              {formatTime(meeting.scheduledAt, { locale })} IST
                            </Text>
                            <Text fontSize="0.75rem" color="#475569">
                              {locale === 'hi' ? 'समय (IST)' : 'Time (Asia/Kolkata)'}
                            </Text>
                          </Stack>
                        </HStack>

                        <HStack
                          bg="#E9F5EC"
                          borderWidth="1px"
                          borderColor="#C6E6CE"
                          borderRadius="10px"
                          p="3"
                          gap="2.5"
                        >
                          <LuMapPin size={18} color="#27833B" aria-hidden="true" />
                          <Stack gap="0">
                            <Text fontSize="0.875rem" fontWeight="700" color="#12365B">
                              {meeting.venue[locale]}
                            </Text>
                            <Text fontSize="0.75rem" color="#475569">
                              {tGram('venue')}
                            </Text>
                          </Stack>
                        </HStack>
                      </SimpleGrid>

                      <HStack gap="2.5" flexWrap="wrap" pt="1">
                        <AppLinkButton
                          href={ROUTES.CITIZEN.GRAM_SABHA_DETAIL(meeting.id)}
                          size="sm"
                          variant="primary"
                          startIcon={<LuFileText size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} />}
                        >
                          {tCommon('readMore')}
                        </AppLinkButton>
                        {isUpcoming ? (
                          <AppLinkButton
                            href={ROUTES.CITIZEN.GRAM_SABHA_SUGGESTION(meeting.id)}
                            size="sm"
                            variant="outline"
                            startIcon={
                              <LuMessageSquarePlus
                                size={ICON_SIZES.sm}
                                strokeWidth={ICON_STROKE_WIDTH}
                              />
                            }
                          >
                            {locale === 'hi' ? 'अपना सुझाव भेजें' : 'Send Suggestion'}
                          </AppLinkButton>
                        ) : null}
                      </HStack>
                    </Stack>
                  </Box>
                );
              })}

              <Pagination
                page={page}
                totalItems={filteredItems.length}
                pageSize={pageSize}
                onPageChange={setPage}
              />
            </Stack>
          )}
        </Stack>
      </ResponsiveContainer>
    </Box>
  );
}
