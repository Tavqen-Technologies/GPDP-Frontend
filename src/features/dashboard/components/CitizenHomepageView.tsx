'use client';

import { Badge, Box, Flex, HStack, SimpleGrid, Stack, Text } from '@chakra-ui/react';
import { useQuery } from '@tanstack/react-query';
import {
  Award,
  Building2,
  Calendar,
  FileText,
  FileWarning,
  Hammer,
  Landmark,
  MapPin,
  Megaphone,
  Paperclip,
  Search,
  Store,
  UserCheck,
  Users,
} from 'lucide-react';
import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';
import { BaseCard } from '@/components/cards/base-card';
import { ServiceCard } from '@/components/cards/service-card';
import { StatCard } from '@/components/cards/stat-card';
import { ResponsiveContainer } from '@/components/common/responsive-container';
import { SectionHeader } from '@/components/common/section-header';
import { SearchBar } from '@/components/data-display/search-bar';
import { AppAlert } from '@/components/feedback/alert';
import { ErrorState } from '@/components/feedback/error-state';
import { CardSkeleton } from '@/components/feedback/skeletons';
import { AppLinkButton } from '@/components/ui/button';
import { NOTICE_CATEGORY_LABELS, SCHEME_CATEGORY_LABELS } from '@/constants/citizen.constants';
import { ROUTES } from '@/config/routes.config';
import { useDebounce } from '@/hooks';
import { QUERY_KEYS } from '@/lib/query-keys';
import { useMocksReady } from '@/mocks/MockProvider';
import { useAuthStore } from '@/store';
import { ICON_SIZES, ICON_STROKE_WIDTH } from '@/theme';
import type { AppLocale } from '@/types';
import { formatDate, formatTime } from '@/utils/format-date';
import { formatNumber } from '@/utils/format-number';
import { dashboardService } from '../services/dashboard.service';

export function CitizenHomepageView() {
  const locale = useLocale() as AppLocale;
  const tCommon = useTranslations('common');
  const tNav = useTranslations('navigation');
  const tCitizen = useTranslations('citizen');
  const tErrors = useTranslations('errors');

  const user = useAuthStore((state) => state.user);
  const authStatus = useAuthStore((state) => state.status);
  const isAuthenticated = authStatus === 'authenticated' && Boolean(user);
  const activeActorHeader = isAuthenticated ? user?.id : 'anonymous';
  const mocksReady = useMocksReady();
  const [searchInput, setSearchInput] = useState('');
  const debouncedQuery = useDebounce(searchInput.trim(), 300);

  const dashboardQuery = useQuery({
    queryKey: QUERY_KEYS.userScoped.citizenDashboard(activeActorHeader ?? 'anonymous'),
    queryFn: () => dashboardService.getDashboard(activeActorHeader),
    enabled: mocksReady,
  });

  const searchQuery = useQuery({
    queryKey: QUERY_KEYS.userScoped.citizenSearch(activeActorHeader ?? 'anonymous', debouncedQuery),
    queryFn: () => dashboardService.searchPortal(debouncedQuery, activeActorHeader),
    enabled: mocksReady && debouncedQuery.length >= 2,
  });

  if (dashboardQuery.isLoading || !mocksReady) {
    return (
      <ResponsiveContainer>
        <Stack gap="6">
          <CardSkeleton count={3} />
          <CardSkeleton count={3} />
        </Stack>
      </ResponsiveContainer>
    );
  }

  if (dashboardQuery.isError || !dashboardQuery.data?.data) {
    return (
      <ResponsiveContainer>
        <ErrorState
          title={tErrors('genericTitle')}
          description={tErrors('genericDescription')}
          retryLabel={tCommon('retry')}
          onRetry={() => void dashboardQuery.refetch()}
        />
      </ResponsiveContainer>
    );
  }

  const data = dashboardQuery.data.data;
  const village = data.village;
  const searchResults = searchQuery.data?.data;
  const hasAnySearchResults =
    searchResults &&
    (searchResults.notices.length > 0 ||
      searchResults.schemes.length > 0 ||
      searchResults.meetings.length > 0 ||
      searchResults.complaints.length > 0 ||
      searchResults.projects.length > 0 ||
      searchResults.services.length > 0);

  const quickServices = [
    {
      id: 'qs-complaint-new',
      icon: <FileWarning size={ICON_SIZES.lg} strokeWidth={ICON_STROKE_WIDTH} />,
      title: locale === 'hi' ? 'शिकायत दर्ज करें' : 'Register Complaint',
      description:
        locale === 'hi'
          ? 'पेयजल, सड़क, बिजली या स्वच्छता समस्या दर्ज करें'
          : 'Report water, road, light, or sanitation issues',
      actionLabel: locale === 'hi' ? 'दर्ज करें' : 'File Now',
      href: ROUTES.CITIZEN.COMPLAINT_NEW,
    },
    {
      id: 'qs-complaints-track',
      icon: <FileText size={ICON_SIZES.lg} strokeWidth={ICON_STROKE_WIDTH} />,
      title: locale === 'hi' ? 'मेरी शिकायतें / स्थिति' : 'My Complaints / Track',
      description: isAuthenticated
        ? locale === 'hi'
          ? `दर्ज शिकायतों की प्रगति देखें (${data.summary.openComplaintsCount} सक्रिय)`
          : `Track status and replies (${data.summary.openComplaintsCount} active)`
        : locale === 'hi'
          ? 'लॉगिन करके अपनी शिकायतों की स्थिति देखें'
          : 'Sign in to track your complaint status and replies',
      actionLabel: locale === 'hi' ? 'स्थिति देखें' : 'Track',
      href: ROUTES.CITIZEN.COMPLAINTS,
    },
    {
      id: 'qs-notices',
      icon: <Megaphone size={ICON_SIZES.lg} strokeWidth={ICON_STROKE_WIDTH} />,
      title: locale === 'hi' ? 'ताज़ा सूचनाएं' : 'Latest Notices',
      description:
        locale === 'hi'
          ? 'पंचायत के आधिकारिक आदेश एवं घोषणाएं पढ़ें'
          : 'Official notices, schedules, and documents',
      actionLabel: tCommon('viewAll'),
      href: ROUTES.CITIZEN.NOTICES,
    },
    {
      id: 'qs-gram-sabha',
      icon: <Users size={ICON_SIZES.lg} strokeWidth={ICON_STROKE_WIDTH} />,
      title: locale === 'hi' ? 'ग्राम सभा बैठक' : 'Gram Sabha Meetings',
      description:
        locale === 'hi'
          ? 'आगामी बैठक, एजेंडा, सुझाव व पिछले निर्णय'
          : 'Schedule, agenda, suggestions, and decisions',
      actionLabel: locale === 'hi' ? 'विवरण देखें' : 'Open',
      href: ROUTES.CITIZEN.GRAM_SABHA,
    },
    {
      id: 'qs-schemes',
      icon: <Award size={ICON_SIZES.lg} strokeWidth={ICON_STROKE_WIDTH} />,
      title: locale === 'hi' ? 'सरकारी योजनाएं' : 'Government Schemes',
      description:
        locale === 'hi'
          ? 'किसान, आवास, छात्र एवं पेंशन योजनाओं की जानकारी'
          : 'Explore farmer, housing, student & pension schemes',
      actionLabel: locale === 'hi' ? 'योजनाएं देखें' : 'Browse',
      href: ROUTES.CITIZEN.SCHEMES,
    },
    {
      id: 'qs-members',
      icon: <UserCheck size={ICON_SIZES.lg} strokeWidth={ICON_STROKE_WIDTH} />,
      title: locale === 'hi' ? 'पंचायत सदस्य व संपर्क' : 'Panchayat Members',
      description:
        locale === 'hi'
          ? 'सरपंच, सचिव, पंच व अधिकारियों से संपर्क जानकारी'
          : 'Representatives, roles, and public desk hours',
      actionLabel: locale === 'hi' ? 'संपर्क देखें' : 'Directory',
      href: ROUTES.CITIZEN.MEMBERS,
    },
  ];

  return (
    <ResponsiveContainer>
      <Stack gap={{ base: 6, md: 8 }}>
        {/* Section 03: Welcome Banner */}
        <BaseCard>
          <Flex
            direction={{ base: 'column', md: 'row' }}
            justifyContent="space-between"
            alignItems={{ base: 'flex-start', md: 'center' }}
            gap="3"
          >
            <Stack gap="1">
              <Text as="h1" textStyle="heading2" color="fg.default">
                {isAuthenticated && user?.fullName
                  ? tCitizen('welcomeGreeting', { name: user.fullName })
                  : village.name[locale]}
              </Text>
              <Text textStyle="bodyMedium" color="fg.muted">
                {tCitizen('welcomeSubtitle', { village: village.name[locale] })}
              </Text>
            </Stack>

            <HStack gap="2" flexWrap="wrap">
              {isAuthenticated && user ? (
                <Badge colorPalette="green" size="md">
                  {tCitizen('wardBadge', { ward: user.wardNumber ?? '01' })}
                </Badge>
              ) : (
                <AppLinkButton href={ROUTES.AUTH.LOGIN} size="sm" variant="primary">
                  {tNav('signIn')}
                </AppLinkButton>
              )}
              <Badge colorPalette="green" variant="subtle" size="md">
                {village.district[locale]}, {village.state[locale]}
              </Badge>
            </HStack>
          </Flex>
        </BaseCard>

        {/* Section 04: Debounced Global Search */}
        <BaseCard>
          <Stack gap="3">
            <HStack gap="2">
              <Search size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
              <Text textStyle="label" fontWeight="semibold">
                {tCitizen('globalSearchLabel')}
              </Text>
            </HStack>

            <SearchBar
              label={tCitizen('globalSearchLabel')}
              value={searchInput}
              onChange={setSearchInput}
              placeholder={tCitizen('globalSearchPlaceholder')}
              loading={searchQuery.isFetching}
            />

            {debouncedQuery.length >= 2 && searchResults ? (
              <Box pt="2" borderTopWidth="1px" borderColor="border.default">
                {!hasAnySearchResults ? (
                  <Text textStyle="bodySmall" color="fg.muted">
                    {tCitizen('globalSearchEmpty')}
                  </Text>
                ) : (
                  <Stack gap="3">
                    {searchResults.notices.length > 0 ? (
                      <SearchResultGroup
                        heading={tNav('notices')}
                        items={searchResults.notices.map((n) => ({
                          id: n.id,
                          label: n.title[locale],
                          href: ROUTES.CITIZEN.NOTICE_DETAIL(n.id),
                        }))}
                      />
                    ) : null}
                    {searchResults.schemes.length > 0 ? (
                      <SearchResultGroup
                        heading={tNav('schemes')}
                        items={searchResults.schemes.map((s) => ({
                          id: s.id,
                          label: s.title[locale],
                          href: ROUTES.CITIZEN.SCHEME_DETAIL(s.id),
                        }))}
                      />
                    ) : null}
                    {searchResults.meetings.length > 0 ? (
                      <SearchResultGroup
                        heading={tNav('gramSabha')}
                        items={searchResults.meetings.map((m) => ({
                          id: m.id,
                          label: m.title[locale],
                          href: ROUTES.CITIZEN.GRAM_SABHA_DETAIL(m.id),
                        }))}
                      />
                    ) : null}
                    {searchResults.complaints.length > 0 ? (
                      <SearchResultGroup
                        heading={tNav('complaints')}
                        items={searchResults.complaints.map((c) => ({
                          id: c.id,
                          label: `${c.ticketNumber} — ${c.title}`,
                          href: ROUTES.CITIZEN.COMPLAINT_DETAIL(c.id),
                        }))}
                      />
                    ) : null}
                    {searchResults.projects.length > 0 ? (
                      <SearchResultGroup
                        heading={tNav('projects')}
                        items={searchResults.projects.map((p) => ({
                          id: p.id,
                          label: p.title[locale],
                          href: ROUTES.CITIZEN.PROJECT_DETAIL(p.id),
                        }))}
                      />
                    ) : null}
                    {searchResults.services.length > 0 ? (
                      <SearchResultGroup
                        heading={tNav('localServices')}
                        items={searchResults.services.map((srv) => ({
                          id: srv.id,
                          label: `${srv.businessName} (${srv.ownerName})`,
                          href: ROUTES.CITIZEN.LOCAL_SERVICE_DETAIL(srv.id),
                        }))}
                      />
                    ) : null}
                  </Stack>
                )}
              </Box>
            ) : null}
          </Stack>
        </BaseCard>

        {/* Section 05: Highlighted Important Announcement */}
        {data.importantAnnouncement ? (
          <AppAlert
            status="warning"
            title={`${tCitizen('importantAnnouncement')}: ${data.importantAnnouncement.title[locale]}`}
            description={`${data.importantAnnouncement.summary[locale]} (${formatDate(
              data.importantAnnouncement.publishedAt,
              { locale },
            )})`}
            action={
              <AppLinkButton
                href={ROUTES.CITIZEN.NOTICE_DETAIL(data.importantAnnouncement.id)}
                size="sm"
                variant="primary"
              >
                {tCommon('readMore')}
              </AppLinkButton>
            }
          />
        ) : null}

        {/* Section 06: Exactly 6 Quick Services (3-col Desktop, 2-col Mobile, 1-col <350px) */}
        <Stack gap="4" as="section">
          <SectionHeader
            title={tCitizen('quickServicesTitle')}
            icon={<Landmark size={ICON_SIZES.md} strokeWidth={ICON_STROKE_WIDTH} />}
          />
          <SimpleGrid
            gridTemplateColumns={{
              base: 'repeat(auto-fit, minmax(154px, 1fr))',
              md: 'repeat(2, minmax(0, 1fr))',
              lg: 'repeat(3, minmax(0, 1fr))',
            }}
            gap={{ base: 3, md: 4 }}
          >
            {quickServices.map((card) => (
              <ServiceCard
                key={card.id}
                icon={card.icon}
                title={card.title}
                description={card.description}
                actionLabel={card.actionLabel}
                href={card.href}
              />
            ))}
          </SimpleGrid>
        </Stack>

        {/* Section 07 & 08: Upcoming Gram Sabha & Latest Notices */}
        <SimpleGrid columns={{ base: 1, lg: 2 }} gap="5">
          {/* Upcoming Gram Sabha */}
          <Stack gap="3">
            <SectionHeader
              title={tCitizen('upcomingGramSabha')}
              icon={<Calendar size={ICON_SIZES.md} strokeWidth={ICON_STROKE_WIDTH} />}
            />
            {data.upcomingMeeting ? (
              <BaseCard>
                <Stack gap="3">
                  <Text textStyle="heading4">{data.upcomingMeeting.title[locale]}</Text>
                  <HStack gap="3" flexWrap="wrap" color="fg.muted">
                    <Text textStyle="bodySmall">
                      {formatDate(data.upcomingMeeting.scheduledAt, { locale })} •{' '}
                      {formatTime(data.upcomingMeeting.scheduledAt, { locale })}
                    </Text>
                    <Text textStyle="bodySmall">{data.upcomingMeeting.venue[locale]}</Text>
                  </HStack>
                  <Text textStyle="bodySmall" color="fg.muted">
                    {data.upcomingMeeting.agenda[locale]}
                  </Text>
                  <HStack gap="2" flexWrap="wrap">
                    <AppLinkButton
                      href={ROUTES.CITIZEN.GRAM_SABHA_DETAIL(data.upcomingMeeting.id)}
                      size="sm"
                      variant="primary"
                    >
                      {tCitizen('fullAgenda')}
                    </AppLinkButton>
                    <AppLinkButton
                      href={ROUTES.CITIZEN.GRAM_SABHA_SUGGESTION(data.upcomingMeeting.id)}
                      size="sm"
                      variant="secondary"
                    >
                      {tCitizen('sendSuggestion')}
                    </AppLinkButton>
                    <AppLinkButton
                      href={ROUTES.CITIZEN.GRAM_SABHA_DECISIONS}
                      size="sm"
                      variant="ghost"
                    >
                      {tCitizen('previousDecisions')}
                    </AppLinkButton>
                  </HStack>
                </Stack>
              </BaseCard>
            ) : null}
          </Stack>

          {/* Latest Notices */}
          <Stack gap="3">
            <SectionHeader
              title={tCitizen('latestNotices')}
              icon={<Megaphone size={ICON_SIZES.md} strokeWidth={ICON_STROKE_WIDTH} />}
              action={
                <AppLinkButton href={ROUTES.CITIZEN.NOTICES} size="sm" variant="ghost">
                  {tCommon('viewAll')}
                </AppLinkButton>
              }
            />
            <Stack gap="3">
              {data.latestNotices.map((notice) => (
                <BaseCard key={notice.id}>
                  <Stack gap="2">
                    <HStack justifyContent="space-between" flexWrap="wrap" gap="2">
                      <Badge
                        bg="action.primary.subtle"
                        color="action.primary"
                        variant="subtle"
                        size="sm"
                      >
                        {NOTICE_CATEGORY_LABELS[notice.category][locale]}
                      </Badge>
                      <HStack gap="2" color="fg.muted">
                        {notice.attachmentType !== 'NONE' ? (
                          <Paperclip
                            size={ICON_SIZES.sm}
                            strokeWidth={ICON_STROKE_WIDTH}
                            aria-hidden="true"
                          />
                        ) : null}
                        <Text textStyle="caption">
                          {formatDate(notice.publishedAt, { locale })}
                        </Text>
                      </HStack>
                    </HStack>
                    <Text textStyle="label" fontWeight="semibold">
                      {notice.title[locale]}
                    </Text>
                    <HStack
                      justifyContent="space-between"
                      alignItems="center"
                      flexWrap="wrap"
                      gap="2"
                    >
                      <Text textStyle="caption" color="fg.muted">
                        {notice.issuedBy[locale]}
                      </Text>
                      <AppLinkButton
                        href={ROUTES.CITIZEN.NOTICE_DETAIL(notice.id)}
                        size="sm"
                        variant="outline"
                      >
                        {tCommon('readMore')}
                      </AppLinkButton>
                    </HStack>
                  </Stack>
                </BaseCard>
              ))}
            </Stack>
          </Stack>
        </SimpleGrid>

        {/* Section 09: Government Schemes Highlights */}
        <Stack gap="3">
          <SectionHeader
            title={tCitizen('schemesHighlightTitle')}
            icon={<Award size={ICON_SIZES.md} strokeWidth={ICON_STROKE_WIDTH} />}
            action={
              <AppLinkButton href={ROUTES.CITIZEN.SCHEMES} size="sm" variant="ghost">
                {tCommon('viewAll')}
              </AppLinkButton>
            }
          />
          <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} gap="4">
            {data.featuredSchemes.slice(0, 3).map((scheme) => (
              <BaseCard key={scheme.id}>
                <Stack gap="2.5" h="full" justifyContent="space-between">
                  <Stack gap="1.5">
                    <Badge
                      bg="action.primary.subtle"
                      color="action.primary"
                      variant="subtle"
                      size="sm"
                      alignSelf="flex-start"
                    >
                      {SCHEME_CATEGORY_LABELS[scheme.category][locale]}
                    </Badge>
                    <Text textStyle="heading4">{scheme.title[locale]}</Text>
                    <Text textStyle="bodySmall" color="fg.muted">
                      {scheme.summary[locale]}
                    </Text>
                  </Stack>
                  <HStack
                    justifyContent="space-between"
                    alignItems="center"
                    flexWrap="wrap"
                    gap="2"
                    pt="2"
                  >
                    <Text
                      textStyle="caption"
                      fontWeight="semibold"
                      color="status.warning.fg"
                      bg="status.warning.subtle"
                      px="2.5"
                      py="0.5"
                      borderRadius="sm"
                    >
                      {scheme.benefitSummary[locale]}
                    </Text>
                    <AppLinkButton
                      href={ROUTES.CITIZEN.SCHEME_DETAIL(scheme.id)}
                      size="sm"
                      variant="outline"
                    >
                      {tCitizen('checkEligibility')}
                    </AppLinkButton>
                  </HStack>
                </Stack>
              </BaseCard>
            ))}
          </SimpleGrid>
        </Stack>

        {/* Section 10: Village Statistics */}
        <Stack gap="3">
          <SectionHeader
            title={tCitizen('villageStatsTitle')}
            icon={<Building2 size={ICON_SIZES.md} strokeWidth={ICON_STROKE_WIDTH} />}
            action={
              <AppLinkButton href={ROUTES.CITIZEN.VILLAGE_PROFILE} size="sm" variant="ghost">
                {tNav('villageProfile')}
              </AppLinkButton>
            }
          />
          <SimpleGrid columns={{ base: 2, md: 3, lg: 5 }} gap="3">
            <StatCard
              title={locale === 'hi' ? 'जनसंख्या' : 'Population'}
              value={formatNumber(village.population)}
            />
            <StatCard
              title={locale === 'hi' ? 'परिवार' : 'Families'}
              value={formatNumber(village.families)}
            />
            <StatCard
              title={locale === 'hi' ? 'कुल वार्ड' : 'Wards'}
              value={formatNumber(village.totalWards)}
            />
            <StatCard
              title={locale === 'hi' ? 'विद्यालय' : 'Schools'}
              value={formatNumber(village.schoolsCount)}
            />
            <StatCard
              title={locale === 'hi' ? 'आंगनवाड़ी' : 'Anganwadi'}
              value={formatNumber(village.anganwadiCount)}
            />
          </SimpleGrid>
        </Stack>

        {/* Section 11: Panchayat Representatives */}
        <Stack gap="3">
          <SectionHeader
            title={tCitizen('panchayatRepsTitle')}
            icon={<UserCheck size={ICON_SIZES.md} strokeWidth={ICON_STROKE_WIDTH} />}
            action={
              <AppLinkButton href={ROUTES.CITIZEN.MEMBERS} size="sm" variant="ghost">
                {tCommon('viewAll')}
              </AppLinkButton>
            }
          />
          <SimpleGrid columns={{ base: 1, md: 3 }} gap="4">
            {data.keyRepresentatives.map((member) => (
              <BaseCard key={member.id}>
                <Stack gap="2">
                  <HStack justifyContent="space-between" flexWrap="wrap" gap="2">
                    <Badge
                      bg="action.primary.subtle"
                      color="action.primary"
                      variant="subtle"
                      size="sm"
                    >
                      {member.designation[locale]}
                    </Badge>
                    <Text textStyle="caption" color="fg.muted">
                      {member.publicDeskContact}
                    </Text>
                  </HStack>
                  <Text textStyle="heading4">{member.fullName}</Text>
                  <Text textStyle="caption" color="fg.muted">
                    {member.officeHours}
                  </Text>
                  <Box alignSelf="flex-start">
                    <AppLinkButton
                      href={ROUTES.CITIZEN.MEMBER_DETAIL(member.id)}
                      size="sm"
                      variant="outline"
                    >
                      {tCommon('readMore')}
                    </AppLinkButton>
                  </Box>
                </Stack>
              </BaseCard>
            ))}
          </SimpleGrid>
        </Stack>

        {/* Section 12: Other Services */}
        <Stack gap="3">
          <SectionHeader
            title={tCitizen('otherServicesTitle')}
            icon={<Store size={ICON_SIZES.md} strokeWidth={ICON_STROKE_WIDTH} />}
          />
          <SimpleGrid columns={{ base: 1, md: 3 }} gap="4">
            <ServiceCard
              icon={<Hammer size={ICON_SIZES.lg} strokeWidth={ICON_STROKE_WIDTH} />}
              title={tNav('projects')}
              description={
                locale === 'hi'
                  ? 'गांव के निर्माण कार्यों, बजट व प्रगति की पारदर्शी जानकारी'
                  : 'Transparent budget and progress of village development works'
              }
              actionLabel={tCommon('viewAll')}
              href={ROUTES.CITIZEN.PROJECTS}
            />
            <ServiceCard
              icon={<Store size={ICON_SIZES.lg} strokeWidth={ICON_STROKE_WIDTH} />}
              title={tNav('localServices')}
              description={
                locale === 'hi'
                  ? 'इलेक्ट्रीशियन, प्लंबर, मेडिकल व स्थानीय सेवा प्रदाता खोजें'
                  : 'Find verified local electricians, plumbers, and shops'
              }
              actionLabel={tCommon('viewAll')}
              href={ROUTES.CITIZEN.LOCAL_SERVICES}
            />
            <ServiceCard
              icon={<MapPin size={ICON_SIZES.lg} strokeWidth={ICON_STROKE_WIDTH} />}
              title={tNav('villageProfile')}
              description={
                locale === 'hi'
                  ? 'ग्राम जनसंख्या, सुविधाएं, कार्यालय समय एवं संपर्क विवरण'
                  : 'Village demographics, facilities, and office info'
              }
              actionLabel={tCommon('readMore')}
              href={ROUTES.CITIZEN.VILLAGE_PROFILE}
            />
          </SimpleGrid>
        </Stack>
      </Stack>
    </ResponsiveContainer>
  );
}

function SearchResultGroup({
  heading,
  items,
}: {
  heading: string;
  items: Array<{ id: string; label: string; href: string }>;
}) {
  return (
    <Stack gap="1.5">
      <Text textStyle="caption" fontWeight="bold" color="fg.muted">
        {heading}
      </Text>
      <HStack gap="2" flexWrap="wrap">
        {items.map((item) => (
          <Box
            key={item.id}
            asChild
            px="2.5"
            py="1.5"
            borderRadius="md"
            bg="bg.muted"
            borderWidth="1px"
            borderColor="border.default"
            textDecoration="none"
            color="action.primary"
            _hover={{ bg: 'primary.50' }}
          >
            <Link href={item.href}>
              <Text textStyle="bodySmall">{item.label}</Text>
            </Link>
          </Box>
        ))}
      </HStack>
    </Stack>
  );
}
