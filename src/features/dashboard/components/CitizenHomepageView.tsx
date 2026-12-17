'use client';

import { Badge, Box, Flex, HStack, SimpleGrid, Stack, Text } from '@chakra-ui/react';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowRight,
  Award,
  Building2,
  Calendar,
  CheckCircle2,
  FileText,
  FileWarning,
  Hammer,
  Landmark,
  MapPin,
  Megaphone,
  Paperclip,
  Phone,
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
import { ResponsiveContainer } from '@/components/common/responsive-container';
import { SectionHeader } from '@/components/common/section-header';
import { SearchBar } from '@/components/data-display/search-bar';
import { ErrorState } from '@/components/feedback/error-state';
import { CardSkeleton } from '@/components/feedback/skeletons';
import { AppLinkButton } from '@/components/ui/button';
import { NOTICE_CATEGORY_LABELS, SCHEME_CATEGORY_LABELS } from '@/constants/citizen.constants';
import { ROUTES } from '@/config/routes.config';
import { useDebounce } from '@/hooks';
import { QUERY_KEYS } from '@/lib/query-keys';
import { useMocksReady } from '@/mocks/MockProvider';
import { useAuthStore } from '@/store';
import {
  CITIZEN_PASTEL_BADGES,
  type CitizenPastelTone,
  ICON_SIZES,
  ICON_STROKE_WIDTH,
} from '@/theme';
import type { AppLocale, Notice, Scheme } from '@/types';
import { formatDate, formatTime } from '@/utils/format-date';
import { formatNumber } from '@/utils/format-number';
import { dashboardService } from '../services/dashboard.service';

const NOTICE_CATEGORY_TONE: Record<Notice['category'], CitizenPastelTone> = {
  ANNOUNCEMENT: 'red',
  GRAM_SABHA: 'orange',
  AGRICULTURE: 'orange',
  WATER_SUPPLY: 'blue',
  EDUCATION: 'purple',
  SCHEME: 'green',
  GENERAL: 'neutral',
};

const SCHEME_CATEGORY_TONE: Record<Scheme['category'], CitizenPastelTone> = {
  FARMER: 'green',
  HOUSING: 'green',
  PENSION: 'blue',
  SENIOR_CITIZEN: 'blue',
  STUDENT: 'purple',
  WOMEN: 'orange',
  EMPLOYMENT: 'blue',
};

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
      icon: <FileWarning size={25} strokeWidth={ICON_STROKE_WIDTH} />,
      iconBg: 'citizen.pastelOrangeBg',
      iconColor: 'citizen.pastelOrangeFg',
      title: locale === 'hi' ? 'शिकायत दर्ज करें' : 'Register Complaint',
      description:
        locale === 'hi'
          ? 'पानी, सड़क, नाली या स्ट्रीट लाइट की समस्या फोटो सहित भेजें।'
          : 'Report water, road, drainage, or street light issues with photos.',
      actionLabel: locale === 'hi' ? 'अभी शिकायत करें' : 'File Now',
      href: ROUTES.CITIZEN.COMPLAINT_NEW,
    },
    {
      id: 'qs-complaints-track',
      icon: <FileText size={25} strokeWidth={ICON_STROKE_WIDTH} />,
      iconBg: 'citizen.pastelBlueBg',
      iconColor: 'citizen.pastelBlueFg',
      title: locale === 'hi' ? 'मेरी शिकायतें / स्थिति' : 'My Complaints / Track',
      description: isAuthenticated
        ? locale === 'hi'
          ? `अपनी शिकायत की स्थिति और कार्रवाई देखें (${data.summary.openComplaintsCount} सक्रिय)।`
          : `Track status and action updates (${data.summary.openComplaintsCount} active).`
        : locale === 'hi'
          ? 'लॉगिन करके अपनी शिकायत की स्थिति और कार्रवाई देखें।'
          : 'Sign in to check your complaint status and replies.',
      actionLabel: locale === 'hi' ? 'स्थिति जांचें' : 'Track Status',
      href: ROUTES.CITIZEN.COMPLAINTS,
    },
    {
      id: 'qs-notices',
      icon: <Megaphone size={25} strokeWidth={ICON_STROKE_WIDTH} />,
      iconBg: 'citizen.pastelPurpleBg',
      iconColor: 'citizen.pastelPurpleFg',
      title: locale === 'hi' ? 'ताज़ा सूचनाएं' : 'Latest Notices',
      description:
        locale === 'hi'
          ? 'पंचायत आदेश, नोटिस और मुनादी पढ़ें।'
          : 'Official Panchayat orders, notices, and announcements.',
      actionLabel: locale === 'hi' ? 'सभी सूचनाएं' : 'All Notices',
      href: ROUTES.CITIZEN.NOTICES,
    },
    {
      id: 'qs-gram-sabha',
      icon: <Users size={25} strokeWidth={ICON_STROKE_WIDTH} />,
      iconBg: 'citizen.pastelPinkBg',
      iconColor: 'citizen.pastelPinkFg',
      title: locale === 'hi' ? 'ग्राम सभा बैठक' : 'Gram Sabha Meetings',
      description:
        locale === 'hi'
          ? 'आगामी बैठक, एजेंडा और पिछले निर्णय देखें।'
          : 'Upcoming meetings, agenda items, suggestions, and decisions.',
      actionLabel: locale === 'hi' ? 'विवरण देखें' : 'Open Details',
      href: ROUTES.CITIZEN.GRAM_SABHA,
    },
    {
      id: 'qs-schemes',
      icon: <Award size={25} strokeWidth={ICON_STROKE_WIDTH} />,
      iconBg: 'citizen.pastelAmberBg',
      iconColor: 'citizen.pastelAmberFg',
      title: locale === 'hi' ? 'सरकारी योजनाएं' : 'Government Schemes',
      description:
        locale === 'hi'
          ? 'किसान, आवास, पेंशन और छात्रवृत्ति की जानकारी।'
          : 'Information on farmer, housing, pension, and student schemes.',
      actionLabel: locale === 'hi' ? 'योजनाएं खोजें' : 'Explore Schemes',
      href: ROUTES.CITIZEN.SCHEMES,
    },
    {
      id: 'qs-members',
      icon: <UserCheck size={25} strokeWidth={ICON_STROKE_WIDTH} />,
      iconBg: 'citizen.pastelIndigoBg',
      iconColor: 'citizen.pastelIndigoFg',
      title: locale === 'hi' ? 'पंचायत सदस्य व संपर्क' : 'Panchayat Members',
      description:
        locale === 'hi'
          ? 'अपने वार्ड के प्रतिनिधि और पंचायत कार्यालय से संपर्क करें।'
          : 'Connect with your ward representative and Panchayat office.',
      actionLabel: locale === 'hi' ? 'संपर्क देखें' : 'View Directory',
      href: ROUTES.CITIZEN.MEMBERS,
    },
  ];

  const villageStats = [
    {
      id: 'population',
      value: formatNumber(village.population),
      label: locale === 'hi' ? 'आबादी' : 'Population',
      bg: '#E0F2FE',
      color: '#0369A1',
      borderColor: '#BAE6FD',
    },
    {
      id: 'families',
      value: formatNumber(village.families),
      label: locale === 'hi' ? 'परिवार' : 'Families',
      bg: '#EDE9FE',
      color: '#6D28D9',
      borderColor: '#DDD6FE',
    },
    {
      id: 'wards',
      value: formatNumber(village.totalWards),
      label: locale === 'hi' ? 'वार्ड' : 'Wards',
      bg: '#FFEDD5',
      color: '#C2410C',
      borderColor: '#FED7AA',
    },
    {
      id: 'schools',
      value: formatNumber(village.schoolsCount),
      label: locale === 'hi' ? 'स्कूल' : 'Schools',
      bg: '#FCE7F3',
      color: '#BE185D',
      borderColor: '#FBCFE8',
    },
    {
      id: 'anganwadi',
      value: formatNumber(village.anganwadiCount),
      label: locale === 'hi' ? 'आंगनवाड़ी' : 'Anganwadi',
      bg: '#FEF3C7',
      color: '#B45309',
      borderColor: '#FDE68A',
    },
  ];

  return (
    <ResponsiveContainer>
      <Stack gap={{ base: 5, md: 6 }}>
        {/* Section A: Light Sky Blue & Lavender Hero Mesh Banner + White Search Bar */}
        <Box
          position="relative"
          overflow="hidden"
          borderRadius="16px"
          borderWidth="1px"
          borderColor="#DFE8F7"
          p={{ base: 4, md: 6, lg: 7 }}
          boxShadow="0 2px 10px rgba(71, 102, 158, 0.06)"
          style={{
            background:
              'radial-gradient(ellipse at 10% 15%, #CDEFFF 0%, transparent 55%), radial-gradient(ellipse at 90% 15%, #E5D8FF 0%, transparent 55%), radial-gradient(ellipse at 55% 95%, #FFE6D6 0%, transparent 50%), linear-gradient(120deg, #DDF3FF, #E8EAFF, #F1E8FF)',
          }}
        >
          {/* Subtle decorative wave accent */}
          <Box
            position="absolute"
            insetInlineEnd="-24px"
            top="-24px"
            w="220px"
            h="220px"
            borderRadius="full"
            opacity={0.35}
            pointerEvents="none"
            aria-hidden="true"
            style={{
              background: 'radial-gradient(circle, rgba(255,255,255,0.85) 0%, transparent 70%)',
            }}
          />

          <Stack gap="4" position="relative">
            <Flex
              direction={{ base: 'column', sm: 'row' }}
              justifyContent="space-between"
              alignItems={{ base: 'flex-start', sm: 'center' }}
              gap="2"
            >
              <Text
                fontSize="0.8125rem"
                fontWeight="600"
                color="#2855AB"
                px="3"
                py="1"
                borderRadius="full"
                bg="rgba(255,255,255,0.75)"
                borderWidth="1px"
                borderColor="#CBD8EF"
              >
                {locale === 'hi'
                  ? 'आपकी पंचायत, आपके साथ'
                  : `Your Panchayat, With You • ${village.name[locale]}`}
              </Text>

              <HStack gap="2" flexWrap="wrap">
                {isAuthenticated && user ? (
                  <Badge
                    bg="#FFFFFF"
                    color="#2855AB"
                    borderWidth="1px"
                    borderColor="#CBD8EF"
                    size="sm"
                    borderRadius="full"
                    px="3"
                  >
                    {tCitizen('wardBadge', { ward: user.wardNumber ?? '01' })}
                  </Badge>
                ) : (
                  <AppLinkButton href={ROUTES.AUTH.LOGIN} size="sm" variant="primary">
                    {tNav('signIn')}
                  </AppLinkButton>
                )}
              </HStack>
            </Flex>

            <Stack gap="1.5">
              <Text
                as="h1"
                fontSize={{ base: '1.625rem', md: '2.25rem' }}
                fontWeight="bold"
                color="#27364D"
                lineHeight="1.42"
                pt="2px"
              >
                {isAuthenticated && user?.fullName
                  ? tCitizen('welcomeGreeting', { name: user.fullName })
                  : locale === 'hi'
                    ? 'नमस्ते, नागरिक जी!'
                    : `Welcome to ${village.name[locale]}`}
              </Text>
              <Text fontSize={{ base: 'sm', md: 'md' }} color="#475569" lineHeight="1.55">
                {tCitizen('welcomeSubtitle', { village: village.name[locale] })}
              </Text>
            </Stack>

            <Box
              bg="#FFFFFF"
              color="#27364D"
              borderRadius="14px"
              borderWidth="1px"
              borderColor="#DFE8F7"
              p="2"
              boxShadow="0 4px 18px rgba(75, 112, 180, 0.10)"
            >
              <SearchBar
                label={tCitizen('globalSearchLabel')}
                value={searchInput}
                onChange={setSearchInput}
                placeholder={tCitizen('globalSearchPlaceholder')}
                loading={searchQuery.isFetching}
              />
            </Box>

            {debouncedQuery.length >= 2 && searchResults ? (
              <Box
                bg="bg.surface"
                color="fg.default"
                borderRadius="lg"
                p="4"
                borderWidth="1px"
                borderColor="border.default"
              >
                {!hasAnySearchResults ? (
                  <HStack gap="2" color="fg.muted">
                    <Search
                      size={ICON_SIZES.sm}
                      strokeWidth={ICON_STROKE_WIDTH}
                      aria-hidden="true"
                    />
                    <Text textStyle="bodySmall">{tCitizen('globalSearchEmpty')}</Text>
                  </HStack>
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
        </Box>

        {/* Section B: Compact Soft Orange Announcement Bar (PDF Pages 01 & 14) */}
        {data.importantAnnouncement ? (
          <Flex
            bg="citizen.announcementBg"
            color="citizen.announcementFg"
            borderWidth="1px"
            borderColor="citizen.announcementBorder"
            borderRadius="lg"
            px="4"
            py="3"
            alignItems={{ base: 'flex-start', sm: 'center' }}
            justifyContent="space-between"
            direction={{ base: 'column', sm: 'row' }}
            gap="2.5"
          >
            <HStack gap="2.5" alignItems="flex-start" minW="0">
              <Flex
                w="34px"
                h="34px"
                borderRadius="full"
                bg="citizen.announcementBg"
                color="citizen.announcementIcon"
                alignItems="center"
                justifyContent="center"
                flexShrink={0}
              >
                <Megaphone size={17} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
              </Flex>
              <Text fontSize="sm" fontWeight="medium" lineHeight="1.5">
                <strong>{tCitizen('importantAnnouncement')}:</strong>{' '}
                {data.importantAnnouncement.title[locale]} (
                {formatDate(data.importantAnnouncement.publishedAt, { locale })})
              </Text>
            </HStack>

            <Box
              asChild
              display="inline-flex"
              alignItems="center"
              gap="1"
              fontSize="sm"
              fontWeight="semibold"
              color="action.primary"
              flexShrink={0}
              textDecoration="none"
              _hover={{ textDecoration: 'underline' }}
            >
              <Link href={ROUTES.CITIZEN.NOTICE_DETAIL(data.importantAnnouncement.id)}>
                <span>{tCommon('readMore')}</span>
                <ArrowRight size={14} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
              </Link>
            </Box>
          </Flex>
        ) : null}

        {/* Section C: Quick Services (6 Cards — 3-col Desktop, 2-col Mobile, 1-col <340px) */}
        <Stack gap="3.5" as="section">
          <SectionHeader
            title={tCitizen('quickServicesTitle')}
            icon={<Landmark size={ICON_SIZES.md} strokeWidth={ICON_STROKE_WIDTH} />}
          />
          <SimpleGrid
            gridTemplateColumns={{
              base: 'repeat(auto-fit, minmax(150px, 1fr))',
              md: 'repeat(2, minmax(0, 1fr))',
              lg: 'repeat(3, minmax(0, 1fr))',
            }}
            gap={{ base: 3, md: 4 }}
          >
            {quickServices.map((card) => (
              <ServiceCard
                key={card.id}
                icon={card.icon}
                iconBg={card.iconBg}
                iconColor={card.iconColor}
                title={card.title}
                description={card.description}
                actionLabel={card.actionLabel}
                href={card.href}
              />
            ))}
          </SimpleGrid>
        </Stack>

        {/* Section D: Upcoming Gram Sabha & Latest Notices (2-Col Desktop Split) */}
        <SimpleGrid columns={{ base: 1, lg: 2 }} gap="5">
          {/* Upcoming Gram Sabha Card */}
          <BaseCard>
            <Stack gap="3.5" h="full" justifyContent="space-between">
              <Stack gap="3">
                <Flex alignItems="center" justifyContent="space-between" gap="2" flexWrap="wrap">
                  <HStack gap="2.5">
                    <Flex
                      w="36px"
                      h="36px"
                      borderRadius="full"
                      bg="citizen.pastelPinkBg"
                      color="citizen.pastelPinkFg"
                      alignItems="center"
                      justifyContent="center"
                      flexShrink={0}
                      aria-hidden="true"
                    >
                      <Calendar size={18} strokeWidth={ICON_STROKE_WIDTH} />
                    </Flex>
                    <Text as="h2" textStyle="heading3">
                      {tCitizen('upcomingGramSabha')}
                    </Text>
                  </HStack>
                  <Badge
                    bg="citizen.pastelPinkBg"
                    color="citizen.pastelPinkFg"
                    borderWidth="1px"
                    borderColor="#FBCFE8"
                    size="sm"
                    borderRadius="full"
                    px="2.5"
                  >
                    {locale === 'hi' ? 'आगामी' : 'Upcoming'}
                  </Badge>
                </Flex>

                {data.upcomingMeeting ? (
                  <Stack gap="2.5">
                    <Box
                      px="3"
                      py="2"
                      borderRadius="md"
                      bg="#FDF2F8"
                      borderWidth="1px"
                      borderColor="#FBCFE8"
                      w="fit-content"
                    >
                      <Text fontWeight="bold" fontSize="1rem" color="#9D174D">
                        {formatDate(data.upcomingMeeting.scheduledAt, { locale })} •{' '}
                        {formatTime(data.upcomingMeeting.scheduledAt, { locale })}
                      </Text>
                    </Box>
                    <Text textStyle="bodySmall" color="fg.muted">
                      {data.upcomingMeeting.venue[locale]}
                    </Text>

                    <Box
                      bg="bg.page"
                      borderRadius="md"
                      borderWidth="1px"
                      borderColor="border.default"
                      p="3"
                    >
                      <Text textStyle="caption" fontWeight="bold" color="fg.default" mb="1">
                        {locale === 'hi' ? 'चर्चा के मुख्य विषय' : 'Key Agenda Topics'}
                      </Text>
                      <Text textStyle="bodySmall" color="fg.muted" lineHeight="1.5">
                        {data.upcomingMeeting.agenda[locale]}
                      </Text>
                    </Box>
                  </Stack>
                ) : null}
              </Stack>

              {data.upcomingMeeting ? (
                <HStack gap="2.5" flexWrap="wrap" pt="1">
                  <AppLinkButton
                    href={ROUTES.CITIZEN.GRAM_SABHA_DETAIL(data.upcomingMeeting.id)}
                    size="sm"
                    variant="outline"
                  >
                    {tCitizen('fullAgenda')}
                  </AppLinkButton>
                  <AppLinkButton
                    href={ROUTES.CITIZEN.GRAM_SABHA_SUGGESTION(data.upcomingMeeting.id)}
                    size="sm"
                    variant="primary"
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
              ) : null}
            </Stack>
          </BaseCard>

          {/* Latest Notices Card */}
          <BaseCard>
            <Stack gap="3">
              <Flex alignItems="center" justifyContent="space-between" gap="2">
                <HStack gap="2.5">
                  <Flex
                    w="36px"
                    h="36px"
                    borderRadius="full"
                    bg="citizen.pastelPurpleBg"
                    color="citizen.pastelPurpleFg"
                    alignItems="center"
                    justifyContent="center"
                    flexShrink={0}
                    aria-hidden="true"
                  >
                    <Megaphone size={18} strokeWidth={ICON_STROKE_WIDTH} />
                  </Flex>
                  <Text as="h2" textStyle="heading3">
                    {tCitizen('latestNotices')}
                  </Text>
                </HStack>
                <Box
                  asChild
                  fontSize="sm"
                  fontWeight="semibold"
                  color="action.primary"
                  textDecoration="none"
                  _hover={{ textDecoration: 'underline' }}
                >
                  <Link href={ROUTES.CITIZEN.NOTICES}>{tCommon('viewAll')} →</Link>
                </Box>
              </Flex>

              <Stack gap="2.5">
                {data.latestNotices.map((notice) => {
                  const tone = NOTICE_CATEGORY_TONE[notice.category];
                  const pillStyle = CITIZEN_PASTEL_BADGES[tone];

                  return (
                    <Box
                      key={notice.id}
                      p="3"
                      borderRadius="md"
                      borderWidth="1px"
                      borderColor="border.default"
                      bg="bg.surface"
                      _hover={{ borderColor: 'citizen.borderHover', bg: 'bg.page' }}
                    >
                      <Stack gap="1.5">
                        <HStack justifyContent="space-between" flexWrap="wrap" gap="2">
                          <Badge
                            bg={pillStyle.bg}
                            color={pillStyle.color}
                            size="sm"
                            borderRadius="full"
                            px="2"
                          >
                            {NOTICE_CATEGORY_LABELS[notice.category][locale]}
                          </Badge>
                          <HStack gap="1.5" color="fg.muted">
                            {notice.attachmentType !== 'NONE' ? (
                              <Paperclip
                                size={13}
                                strokeWidth={ICON_STROKE_WIDTH}
                                aria-hidden="true"
                              />
                            ) : null}
                            <Text textStyle="caption">
                              {formatDate(notice.publishedAt, { locale })}
                            </Text>
                          </HStack>
                        </HStack>

                        <Box
                          asChild
                          fontWeight="semibold"
                          fontSize="0.9375rem"
                          color="fg.default"
                          textDecoration="none"
                          _hover={{ color: 'action.primary', textDecoration: 'underline' }}
                        >
                          <Link href={ROUTES.CITIZEN.NOTICE_DETAIL(notice.id)}>
                            {notice.title[locale]}
                          </Link>
                        </Box>

                        <Text textStyle="caption" color="fg.muted">
                          {notice.issuedBy[locale]}
                        </Text>
                      </Stack>
                    </Box>
                  );
                })}
              </Stack>
            </Stack>
          </BaseCard>
        </SimpleGrid>

        {/* Section E: Government Schemes (2-col Desktop / 1-col Mobile — PDF Pages 01 & 14) */}
        <Stack gap="3">
          <SectionHeader
            title={tCitizen('schemesHighlightTitle')}
            icon={<Award size={ICON_SIZES.md} strokeWidth={ICON_STROKE_WIDTH} />}
            action={
              <Box
                asChild
                fontSize="sm"
                fontWeight="semibold"
                color="action.primary"
                textDecoration="none"
                _hover={{ textDecoration: 'underline' }}
              >
                <Link href={ROUTES.CITIZEN.SCHEMES}>{tCommon('viewAll')} →</Link>
              </Box>
            }
          />
          <SimpleGrid columns={{ base: 1, md: 2 }} gap="4">
            {data.featuredSchemes.slice(0, 2).map((scheme) => {
              const pillStyle = CITIZEN_PASTEL_BADGES[SCHEME_CATEGORY_TONE[scheme.category]];

              return (
                <BaseCard key={scheme.id}>
                  <Stack gap="2.5" h="full" justifyContent="space-between">
                    <Stack gap="2">
                      <HStack justifyContent="space-between" flexWrap="wrap" gap="2">
                        <Badge
                          bg={pillStyle.bg}
                          color={pillStyle.color}
                          size="sm"
                          borderRadius="full"
                          px="2.5"
                        >
                          {SCHEME_CATEGORY_LABELS[scheme.category][locale]}
                        </Badge>
                        <Text
                          textStyle="caption"
                          fontWeight="semibold"
                          color="citizen.pastelAmberFg"
                          bg="#FFF7E6"
                          borderWidth="1px"
                          borderColor="#FDE68A"
                          px="2.5"
                          py="0.5"
                          borderRadius="full"
                        >
                          {scheme.benefitSummary[locale]}
                        </Text>
                      </HStack>
                      <Text as="h3" textStyle="heading4">
                        {scheme.title[locale]}
                      </Text>
                      <Text textStyle="bodySmall" color="fg.muted">
                        {scheme.summary[locale]}
                      </Text>
                    </Stack>

                    <Box
                      asChild
                      display="inline-flex"
                      alignItems="center"
                      gap="1.5"
                      fontSize="sm"
                      fontWeight="semibold"
                      color="action.primary"
                      textDecoration="none"
                      pt="1"
                      _hover={{ textDecoration: 'underline' }}
                    >
                      <Link href={ROUTES.CITIZEN.SCHEME_DETAIL(scheme.id)}>
                        <span>{tCitizen('checkEligibility')}</span>
                        <ArrowRight size={14} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
                      </Link>
                    </Box>
                  </Stack>
                </BaseCard>
              );
            })}
          </SimpleGrid>
        </Stack>

        {/* Section F: Village Statistics (Soft Mint Boxes: 5-col Desktop / 3-col Mobile — PDF Pages 01 & 14) */}
        <Stack gap="3">
          <SectionHeader
            title={tCitizen('villageStatsTitle')}
            icon={<Building2 size={ICON_SIZES.md} strokeWidth={ICON_STROKE_WIDTH} />}
            action={
              <Box
                asChild
                fontSize="sm"
                fontWeight="semibold"
                color="action.primary"
                textDecoration="none"
                _hover={{ textDecoration: 'underline' }}
              >
                <Link href={ROUTES.CITIZEN.VILLAGE_PROFILE}>{tNav('villageProfile')} →</Link>
              </Box>
            }
          />
          <BaseCard>
            <SimpleGrid columns={{ base: 3, md: 5 }} gap={{ base: 2.5, md: 3.5 }}>
              {villageStats.map((stat) => (
                <Box
                  key={stat.id}
                  bg={stat.bg}
                  borderWidth="1px"
                  borderColor={stat.borderColor}
                  borderRadius="12px"
                  p={{ base: '3.5', md: '4' }}
                  textAlign="center"
                >
                  <Text
                    fontSize={{ base: '1.25rem', md: '1.5rem' }}
                    fontWeight="bold"
                    color={stat.color}
                    lineHeight="1.4"
                  >
                    {stat.value}
                  </Text>
                  <Text textStyle="caption" color="#334155" fontWeight="semibold" mt="1">
                    {stat.label}
                  </Text>
                </Box>
              ))}
            </SimpleGrid>
          </BaseCard>
        </Stack>

        {/* Section G: Panchayat Representatives (3-col Desktop / 1-col Mobile — PDF Pages 01 & 14) */}
        <Stack gap="3">
          <SectionHeader
            title={tCitizen('panchayatRepsTitle')}
            icon={<UserCheck size={ICON_SIZES.md} strokeWidth={ICON_STROKE_WIDTH} />}
            action={
              <Box
                asChild
                fontSize="sm"
                fontWeight="semibold"
                color="action.primary"
                textDecoration="none"
                _hover={{ textDecoration: 'underline' }}
              >
                <Link href={ROUTES.CITIZEN.MEMBERS}>{tCommon('viewAll')} →</Link>
              </Box>
            }
          />
          <SimpleGrid columns={{ base: 1, md: 3 }} gap="4">
            {data.keyRepresentatives.map((member) => (
              <BaseCard key={member.id}>
                <Stack gap="2.5">
                  <HStack gap="2.5" alignItems="center">
                    <Flex
                      w="40px"
                      h="40px"
                      borderRadius="full"
                      bg="citizen.pastelIndigoBg"
                      color="citizen.pastelIndigoFg"
                      alignItems="center"
                      justifyContent="center"
                      flexShrink={0}
                      aria-hidden="true"
                    >
                      <CheckCircle2 size={18} strokeWidth={ICON_STROKE_WIDTH} />
                    </Flex>
                    <Stack gap="0.5" minW="0">
                      <Text
                        as="h3"
                        textStyle="label"
                        fontWeight="bold"
                        lineHeight="1.5"
                        pt="2px"
                        truncate
                      >
                        {member.designation[locale]}
                      </Text>
                      <Text
                        textStyle="bodySmall"
                        color="fg.default"
                        lineHeight="1.5"
                        pt="1px"
                        truncate
                      >
                        {member.fullName}
                      </Text>
                    </Stack>
                  </HStack>

                  {member.officeHours ? (
                    <Text textStyle="caption" color="fg.muted">
                      {member.officeHours}
                    </Text>
                  ) : null}

                  <HStack
                    justifyContent="space-between"
                    alignItems="center"
                    flexWrap="wrap"
                    gap="2"
                  >
                    <HStack
                      gap="1.5"
                      px="2.5"
                      py="1"
                      borderRadius="full"
                      bg="citizen.surfaceSoft"
                      borderWidth="1px"
                      borderColor="border.strong"
                      color="citizen.link"
                    >
                      <Phone size={12} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
                      <Text fontSize="xs" fontWeight="semibold">
                        {member.publicDeskContact ?? '+91-0000-000000'}
                      </Text>
                    </HStack>

                    <Box
                      asChild
                      fontSize="xs"
                      fontWeight="semibold"
                      color="action.primary"
                      textDecoration="none"
                      _hover={{ textDecoration: 'underline' }}
                    >
                      <Link href={ROUTES.CITIZEN.MEMBER_DETAIL(member.id)}>
                        {tCommon('readMore')} →
                      </Link>
                    </Box>
                  </HStack>
                </Stack>
              </BaseCard>
            ))}
          </SimpleGrid>
        </Stack>

        {/* Section H: Additional Existing Citizen Services */}
        <Stack gap="3">
          <SectionHeader
            title={tCitizen('otherServicesTitle')}
            icon={<Store size={ICON_SIZES.md} strokeWidth={ICON_STROKE_WIDTH} />}
          />
          <SimpleGrid columns={{ base: 1, md: 3 }} gap="4">
            <ServiceCard
              icon={<Hammer size={25} strokeWidth={ICON_STROKE_WIDTH} />}
              iconBg="citizen.pastelCoralBg"
              iconColor="citizen.pastelCoralFg"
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
              icon={<Store size={25} strokeWidth={ICON_STROKE_WIDTH} />}
              iconBg="citizen.pastelSkyBg"
              iconColor="citizen.pastelSkyFg"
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
              icon={<MapPin size={25} strokeWidth={ICON_STROKE_WIDTH} />}
              iconBg="citizen.pastelVioletBg"
              iconColor="citizen.pastelVioletFg"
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
            bg="citizen.surfaceSoft"
            borderWidth="1px"
            borderColor="citizen.borderHover"
            textDecoration="none"
            color="action.primary"
            _hover={{ bg: 'citizen.surfaceActiveNav' }}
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
