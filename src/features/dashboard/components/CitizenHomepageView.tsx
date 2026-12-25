import { Badge, Box, Flex, HStack, SimpleGrid, Stack, Text } from '@chakra-ui/react';
import { useQuery } from '@tanstack/react-query';
import { LuArrowRight, LuAward, LuBuilding2, LuCircleCheck, LuChevronRight, LuClipboardList, LuLandmark, LuPaperclip, LuPhone, LuStore, LuUserCheck } from 'react-icons/lu';
import { Link } from 'react-router-dom';
import { useLocale, useTranslations } from '@/i18n/I18nContext';
import { useState } from 'react';
import { BaseCard } from '@/components/cards/base-card';
import { DashboardStatCard } from '@/components/cards/stat-card';
import { GradientIcon } from '@/components/common/GradientIcon';
import { KPIIcon } from '@/components/common/KPIIcon';
import { ResponsiveContainer } from '@/components/common/responsive-container';
import { SectionHeader } from '@/components/common/section-header';
import { HeroCarousel } from '@/components/home/HeroCarousel';
import { HomeSearchActions } from '@/components/home/HomeSearchActions';
import { ErrorState } from '@/components/feedback/error-state';
import { CardSkeleton } from '@/components/feedback/skeletons';
import { AppButton, AppLinkButton } from '@/components/ui/button';
import type { GpdpIconKey } from '@/config/icon.config';
import {
  NOTICE_CATEGORY_LABELS,
  PROJECT_STATUS_LABELS,
  SCHEME_CATEGORY_LABELS,
  getComplaintStatusMeta,
} from '@/constants/citizen.constants';
import { ROUTES } from '@/config/routes.config';
import { getHeroSlides } from '@/data/heroSlides';
import { CitizenLoginModal } from '@/features/auth';
import { useCitizenAuthGuard, useDebounce } from '@/hooks';
import { QUERY_KEYS } from '@/lib/query-keys';
import { useMocksReady } from '@/mocks/MockProvider';
import { useAuthStore } from '@/store';
import {
  CITIZEN_PASTEL_BADGES,
  type CitizenPastelTone,
  ICON_SIZES,
  ICON_STROKE_WIDTH,
  JIVNARA_SHADOWS,
  type KpiTone,
} from '@/theme';
import type { AppLocale, Notice, Scheme } from '@/types';
import { formatDate, formatTime } from '@/utils/format-date';
import { formatNumber } from '@/utils/format-number';
import { AnnouncementTickerBar } from './AnnouncementTickerBar';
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
  AGRICULTURE: 'green',
  EDUCATION: 'purple',
  EMPLOYMENT: 'blue',
  HOUSING: 'green',
  HEALTHCARE: 'green',
  WOMEN_AND_CHILD: 'orange',
  PENSION: 'blue',
  RURAL_DEVELOPMENT: 'blue',
  DIGITAL_SERVICES: 'purple',
  MGNREGA: 'orange',
  FARMER: 'green',
  SENIOR_CITIZEN: 'blue',
  STUDENT: 'purple',
  WOMEN: 'orange',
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
  const { requireAuth, modalProps } = useCitizenAuthGuard();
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
  const heroSlides = getHeroSlides(village);

  const allQuickServices: Array<{
    id: string;
    iconKey: GpdpIconKey;
    title: string;
    description: string;
    href: string;
    requiresAuth?: boolean;
  }> = [
    {
      id: 'qs-complaint-new',
      iconKey: 'complaints',
      title: locale === 'hi' ? 'शिकायत दर्ज करें' : 'Register Complaint',
      description:
        locale === 'hi'
          ? 'पानी, सड़क, नाली या स्ट्रीट लाइट की समस्या फोटो सहित भेजें।'
          : 'Report water, road, drainage, or street light issues with photos.',
      href: ROUTES.CITIZEN.COMPLAINT_NEW,
      requiresAuth: true,
    },
    {
      id: 'qs-complaints-track',
      iconKey: 'trackComplaints',
      title: locale === 'hi' ? 'शिकायत ट्रैक करें' : 'Track Complaint',
      description: isAuthenticated
        ? locale === 'hi'
          ? `अपनी शिकायत की स्थिति और कार्रवाई देखें (${data.summary.openComplaintsCount} सक्रिय)।`
          : `Track status and action updates (${data.summary.openComplaintsCount} active).`
        : locale === 'hi'
          ? 'लॉगिन करके अपनी शिकायत की स्थिति और कार्रवाई देखें।'
          : 'Sign in to check your complaint status and replies.',
      href: ROUTES.CITIZEN.COMPLAINTS,
      requiresAuth: true,
    },
    {
      id: 'qs-notices',
      iconKey: 'notices',
      title: locale === 'hi' ? 'डिजिटल सूचना पटल' : 'Digital Notice Board',
      description:
        locale === 'hi'
          ? 'पंचायत आदेश, नोटिस और मुनादी पढ़ें।'
          : 'Official Panchayat orders, notices, and announcements.',
      href: ROUTES.CITIZEN.NOTICES,
    },
    {
      id: 'qs-gram-sabha',
      iconKey: 'gramSabha',
      title: locale === 'hi' ? 'ग्राम सभा' : 'Gram Sabha',
      description:
        locale === 'hi'
          ? 'आगामी बैठक, एजेंडा और पिछले निर्णय देखें।'
          : 'Upcoming meetings, agenda items, suggestions, and decisions.',
      href: ROUTES.CITIZEN.GRAM_SABHA,
    },
    {
      id: 'qs-projects',
      iconKey: 'projects',
      title: locale === 'hi' ? 'विकास कार्य' : 'Development Works',
      description:
        locale === 'hi'
          ? 'गांव के निर्माण कार्यों, बजट व प्रगति की पारदर्शी जानकारी'
          : 'Transparent budget and progress of village development works',
      href: ROUTES.CITIZEN.PROJECTS,
    },
    {
      id: 'qs-documents',
      iconKey: 'documents',
      title: locale === 'hi' ? 'दस्तावेज़ पुस्तकालय' : 'Document Library',
      description:
        locale === 'hi'
          ? 'आवेदन प्रपत्र, शासकीय आदेश व पंचायत अभिलेख डाउनलोड करें।'
          : 'Download forms, government orders, reports, and Panchayat documents.',
      href: ROUTES.CITIZEN.DOCUMENTS,
    },
    {
      id: 'qs-schemes',
      iconKey: 'schemes',
      title: locale === 'hi' ? 'सरकारी योजनाएं' : 'Government Schemes',
      description:
        locale === 'hi'
          ? 'किसान, आवास, पेंशन और छात्रवृत्ति की जानकारी।'
          : 'Information on farmer, housing, pension, and student schemes.',
      href: ROUTES.CITIZEN.SCHEMES,
    },
    {
      id: 'qs-members',
      iconKey: 'members',
      title: locale === 'hi' ? 'पंचायत प्रतिनिधि' : 'Panchayat Members',
      description:
        locale === 'hi'
          ? 'अपने वार्ड के प्रतिनिधि और पंचायत कार्यालय से संपर्क करें।'
          : 'Connect with your ward representative and Panchayat office.',
      href: ROUTES.CITIZEN.MEMBERS,
    },
  ];

  // C01 Guest homepage displays at most 6 primary services; C04 Authenticated displays up to 8 + All Services
  const quickServices = isAuthenticated ? allQuickServices : allQuickServices.slice(0, 6);

  const villageStats: Array<{
    id: string;
    value: string;
    label: string;
    tone: KpiTone;
    iconKey: GpdpIconKey;
  }> = [
    {
      id: 'population',
      value: formatNumber(village.population),
      label: locale === 'hi' ? 'आबादी' : 'Population',
      tone: 'blue',
      iconKey: 'members',
    },
    {
      id: 'families',
      value: formatNumber(village.families),
      label: locale === 'hi' ? 'परिवार' : 'Families',
      tone: 'purple',
      iconKey: 'gramSabha',
    },
    {
      id: 'wards',
      value: formatNumber(village.totalWards),
      label: locale === 'hi' ? 'वार्ड' : 'Wards',
      tone: 'amber',
      iconKey: 'wards',
    },
    {
      id: 'schools',
      value: formatNumber(village.schoolsCount),
      label: locale === 'hi' ? 'स्कूल' : 'Schools',
      tone: 'green',
      iconKey: 'education',
    },
    {
      id: 'anganwadi',
      value: formatNumber(village.anganwadiCount),
      label: locale === 'hi' ? 'आंगनवाड़ी' : 'Anganwadi',
      tone: 'red',
      iconKey: 'health',
    },
  ];

  return (
    <ResponsiveContainer>
      <Stack gap={{ base: 4, md: 5 }}>
        {/* Section A: Full-Width Photographic Hero Carousel */}
        <HeroCarousel
          slides={heroSlides}
          locale={locale}
          onProtectedAction={requireAuth}
        />

        {/* Section B: Persistent Search Bar & Primary Quick Action Buttons */}
        <HomeSearchActions
          locale={locale}
          searchInput={searchInput}
          onSearchChange={setSearchInput}
          debouncedQuery={debouncedQuery}
          isSearching={searchQuery.isFetching}
          searchResults={searchResults}
          onProtectedAction={requireAuth}
          SearchResultGroupComponent={SearchResultGroup}
        />

        {/* Section C: Sliding Red Important Announcement Ticker Bar */}
        <AnnouncementTickerBar
          notices={data.latestNotices}
          importantAnnouncement={data.importantAnnouncement}
          locale={locale}
        />

        {/* C04 Authenticated Citizen Greeting & Summary KPI Cards (Hidden from Guests) */}
        {isAuthenticated ? (
          <Stack gap="3">
            {user ? (
              <HStack justifyContent="space-between" flexWrap="wrap" gap="2" px="1">
                <Badge
                  bg="#F6FAFD"
                  color="#172B4D"
                  borderWidth="1px"
                  borderColor="#D7E1EB"
                  size="sm"
                  borderRadius="full"
                  px="3"
                  py="1"
                >
                  {tCitizen('welcomeGreeting', { name: user.fullName })} •{' '}
                  {tCitizen('wardBadge', { ward: user.wardNumber ?? '01' })}
                </Badge>
              </HStack>
            ) : null}
            <SimpleGrid columns={{ base: 2, lg: 4 }} gap={{ base: '3', md: '4' }}>
              <DashboardStatCard
                title={locale === 'hi' ? 'मेरी कुल शिकायतें' : 'My Total Complaints'}
                value={formatNumber(data.summary.totalComplaintsCount ?? 0)}
                tone="blue"
                iconKey="complaints"
                href={ROUTES.CITIZEN.COMPLAINTS}
              />
              <DashboardStatCard
                title={locale === 'hi' ? 'लंबित शिकायतें' : 'Pending Complaints'}
                value={formatNumber(data.summary.pendingComplaintsCount ?? data.summary.openComplaintsCount)}
                tone="amber"
                iconKey="trackComplaints"
                href={ROUTES.CITIZEN.COMPLAINTS}
              />
              <DashboardStatCard
                title={locale === 'hi' ? 'निराकृत शिकायतें' : 'Resolved Complaints'}
                value={formatNumber(data.summary.resolvedComplaintsCount ?? 0)}
                tone="green"
                iconKey="approvals"
                href={ROUTES.CITIZEN.COMPLAINTS}
              />
              <DashboardStatCard
                title={locale === 'hi' ? 'अपठित अधिसूचनाएं' : 'Unread Notifications'}
                value={formatNumber(data.summary.unreadNotificationsCount)}
                tone="purple"
                iconKey="notifications"
                href={ROUTES.CITIZEN.NOTIFICATIONS}
              />
            </SimpleGrid>
          </Stack>
        ) : null}

        {/* Section D: Quick Services — Max 6 for Guest + All Services action */}
        <Box
          id="citizen-services"
          scrollMarginTop="84px"
          as="section"
          bg="#FFFFFF"
          borderRadius="18px"
          borderWidth="1px"
          borderColor="#E6EDF4"
          p={{ base: '14px', md: '20px' }}
          boxShadow={JIVNARA_SHADOWS.cardAndKpi}
        >
          <Stack gap="4">
            <SectionHeader
              title={tCitizen('quickServicesTitle')}
              icon={<LuLandmark size={ICON_SIZES.md} strokeWidth={ICON_STROKE_WIDTH} />}
              action={
                <Box
                  asChild
                  fontSize="sm"
                  fontWeight="700"
                  color="#075A95"
                  textDecoration="none"
                  _hover={{ textDecoration: 'underline', color: '#064979' }}
                >
                  <Link to={ROUTES.CITIZEN.SERVICES}>
                    {tCitizen('allServices')} →
                  </Link>
                </Box>
              }
            />
            <SimpleGrid
              columns={{ base: 2, sm: 3, lg: isAuthenticated ? 4 : 3 }}
              gap={{ base: '4', md: '5' }}
            >
              {quickServices.map((item) => (
                <Box
                  key={item.id}
                  asChild
                  display="flex"
                  flexDirection="column"
                  alignItems="center"
                  justifyContent="flex-start"
                  textAlign="center"
                  p="2.5"
                  borderRadius="14px"
                  textDecoration="none"
                  transition="background-color 150ms ease, transform 150ms ease"
                  _hover={{
                    bg: '#F6FAFD',
                    transform: 'translateY(-2px)',
                  }}
                  _focusVisible={{
                    outline: '3px solid #1263AC',
                    outlineOffset: '3px',
                  }}
                >
                  <Link
                    to={item.href}
                    onClick={(e) => {
                      if (item.requiresAuth && !isAuthenticated) {
                        e.preventDefault();
                        requireAuth(item.href, item.title);
                      }
                    }}
                  >
                    <GradientIcon
                      iconKey={item.iconKey}
                      label={item.title}
                      size={58}
                      iconSize={26}
                    />
                  </Link>
                </Box>
              ))}
            </SimpleGrid>
          </Stack>
        </Box>

        {/* Section D: Illustrated Upcoming Gram Sabha & Latest Notices (2-Col Desktop Split) */}
        <SimpleGrid columns={{ base: 1, lg: 2 }} gap="5">
          {/* Illustrated Next Gram Sabha Banner (Page 2 Reference) */}
          <Box
            position="relative"
            overflow="hidden"
            borderRadius="18px"
            borderWidth="1px"
            borderColor="#E6EDF4"
            p={{ base: '16px', md: '24px' }}
            boxShadow={JIVNARA_SHADOWS.cardAndKpi}
            display="flex"
            flexDirection="column"
            justifyContent="space-between"
            style={{
              background:
                'linear-gradient(135deg, #E4F3FF 0%, #F6FAFD 55%, #E4F6EB 100%)',
            }}
          >
            {/* Village & Panchayat Bhawan Illustration */}
            <Box
              position="absolute"
              right="0"
              bottom="0"
              w={{ base: '175px', sm: '215px' }}
              opacity={0.92}
              pointerEvents="none"
              aria-hidden="true"
            >
              <svg viewBox="0 0 220 120" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M0 105C45 92 95 96 140 102C175 106 200 100 220 96V120H0V105Z" fill="#B8E5C5" />
                <path d="M25 120C68 104 115 106 155 120H25Z" fill="#FDE6B8" />
                <circle cx="52" cy="74" r="14" fill="#4F9E5F" />
                <rect x="50" y="86" width="4" height="16" fill="#7C5A3C" />
                <circle cx="194" cy="68" r="18" fill="#287744" />
                <rect x="191" y="84" width="5" height="18" fill="#7C5A3C" />
                <rect x="86" y="54" width="92" height="50" rx="3" fill="#FFFFFF" stroke="#075A95" strokeWidth="1.5" />
                <path d="M78 54L132 30L186 54H78Z" fill="#075A95" />
                <rect x="104" y="42" width="56" height="10" rx="2" fill="#E4F3FF" />
                <rect x="122" y="76" width="20" height="28" rx="1.5" fill="#1E1E69" />
                <rect x="96" y="66" width="16" height="14" rx="1.5" fill="#A9DDFB" />
                <rect x="152" y="66" width="16" height="14" rx="1.5" fill="#A9DDFB" />
              </svg>
            </Box>

            <Stack gap="3.5" position="relative" zIndex={1} maxW={{ base: '85%', sm: '72%' }}>
              <HStack gap="2.5">
                <KPIIcon iconKey="gramSabha" size={44} iconSize={22} />
                <Stack gap="0">
                  <Text as="h2" fontSize="1.25rem" fontWeight="700" color="#191D20" lineHeight="1.35">
                    {tCitizen('upcomingGramSabha')}
                  </Text>
                  <Text fontSize="0.75rem" fontWeight="700" color="#075A95">
                    {locale === 'hi' ? 'आगामी बैठक' : 'Upcoming Meeting'}
                  </Text>
                </Stack>
              </HStack>

              {data.upcomingMeeting ? (
                <Stack gap="2">
                  <Text fontSize="1rem" fontWeight="700" color="#1E1E69">
                    {formatDate(data.upcomingMeeting.scheduledAt, { locale })} •{' '}
                    {formatTime(data.upcomingMeeting.scheduledAt, { locale })}
                  </Text>
                  <Text fontSize="0.875rem" color="#344553" lineHeight="1.5">
                    {data.upcomingMeeting.venue[locale]}
                  </Text>
                  <Box
                    bg="#FFFFFFEB"
                    borderRadius="12px"
                    borderWidth="1px"
                    borderColor="#D7E1EB"
                    p="3"
                  >
                    <Text fontSize="0.75rem" fontWeight="700" color="#23374B" mb="1">
                      {locale === 'hi' ? 'चर्चा के मुख्य विषय' : 'Key Agenda Topics'}
                    </Text>
                    <Text fontSize="0.875rem" color="#344553" lineHeight="1.5">
                      {data.upcomingMeeting.agenda[locale]}
                    </Text>
                  </Box>
                </Stack>
              ) : null}
            </Stack>

            {data.upcomingMeeting ? (
              <HStack gap="2.5" flexWrap="wrap" pt="4" position="relative" zIndex={1}>
                <AppLinkButton
                  href={ROUTES.CITIZEN.GRAM_SABHA_DETAIL(data.upcomingMeeting.id)}
                  size="sm"
                  variant="primary"
                >
                  {tCitizen('fullAgenda')}
                </AppLinkButton>
                <AppButton
                  size="sm"
                  variant="secondary"
                  onClick={() =>
                    requireAuth(
                      ROUTES.CITIZEN.GRAM_SABHA_SUGGESTION(data.upcomingMeeting!.id),
                      tCitizen('sendSuggestion'),
                    )
                  }
                >
                  {tCitizen('sendSuggestion')}
                </AppButton>
                <AppLinkButton
                  href={ROUTES.CITIZEN.GRAM_SABHA_DECISIONS}
                  size="sm"
                  variant="outline"
                >
                  {tCitizen('previousDecisions')}
                </AppLinkButton>
              </HStack>
            ) : null}
          </Box>

          {/* Latest Notices Card */}
          <BaseCard>
            <Stack gap="3.5">
              <Flex alignItems="center" justifyContent="space-between" gap="2">
                <HStack gap="2.5">
                  <KPIIcon iconKey="notices" size={44} iconSize={22} />
                  <Text as="h2" fontSize="1.25rem" fontWeight="700" color="#191D20">
                    {tCitizen('latestNotices')}
                  </Text>
                </HStack>
                <Box
                  asChild
                  display="inline-flex"
                  alignItems="center"
                  gap="1"
                  fontSize="0.875rem"
                  fontWeight="700"
                  color="#075A95"
                  textDecoration="none"
                  _hover={{ textDecoration: 'underline', color: '#064979' }}
                >
                  <Link to={ROUTES.CITIZEN.NOTICES}>
                    <span>{tCommon('viewAll')}</span>
                    <LuChevronRight size={16} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
                  </Link>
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
                              <LuPaperclip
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
                          <Link to={ROUTES.CITIZEN.NOTICE_DETAIL(notice.id)}>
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

        {/* Development Works (Max 2 Active Published Projects — C01 & C04) */}
        {data.activeProjects && data.activeProjects.length > 0 ? (
          <Stack gap="3">
            <SectionHeader
              title={tNav('projects')}
              icon={<LuBuilding2 size={ICON_SIZES.md} strokeWidth={ICON_STROKE_WIDTH} />}
              action={
                <Box
                  asChild
                  fontSize="sm"
                  fontWeight="semibold"
                  color="action.primary"
                  textDecoration="none"
                  _hover={{ textDecoration: 'underline' }}
                >
                  <Link to={ROUTES.CITIZEN.PROJECTS}>{tCommon('viewAll')} →</Link>
                </Box>
              }
            />
            <SimpleGrid columns={{ base: 1, md: 2 }} gap="4">
              {data.activeProjects.slice(0, 2).map((project) => {
                const statusMeta = PROJECT_STATUS_LABELS[project.status];
                return (
                  <BaseCard key={project.id}>
                    <Stack gap="2.5">
                      <HStack justifyContent="space-between" flexWrap="wrap" gap="2">
                        <Badge
                          bg="#E4F3FF"
                          color="#075A95"
                          borderRadius="full"
                          px="2.5"
                          size="sm"
                        >
                          {statusMeta.label[locale]}
                        </Badge>
                        <Text fontSize="xs" fontWeight="700" color="#19663D">
                          {project.progressPercent}% {locale === 'hi' ? 'पूर्ण' : 'Complete'}
                        </Text>
                      </HStack>
                      <Text as="h3" textStyle="heading4">
                        {project.title[locale]}
                      </Text>
                      <Box h="8px" w="full" bg="#E6EDF4" borderRadius="full" overflow="hidden">
                        <Box
                          h="full"
                          w={`${Math.min(100, Math.max(0, project.progressPercent))}%`}
                          bg="#075A95"
                          borderRadius="full"
                        />
                      </Box>
                      <Box
                        asChild
                        display="inline-flex"
                        alignItems="center"
                        gap="1"
                        fontSize="sm"
                        fontWeight="600"
                        color="action.primary"
                        textDecoration="none"
                        _hover={{ textDecoration: 'underline' }}
                      >
                        <Link to={ROUTES.CITIZEN.PROJECT_DETAIL(project.id)}>
                          <span>{locale === 'hi' ? 'विवरण देखें' : 'View Details'}</span>
                          <LuArrowRight size={14} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
                        </Link>
                      </Box>
                    </Stack>
                  </BaseCard>
                );
              })}
            </SimpleGrid>
          </Stack>
        ) : null}

        {/* Authenticated Recent Complaints (C04 Only) */}
        {isAuthenticated && data.recentComplaints && data.recentComplaints.length > 0 ? (
          <Stack gap="3">
            <SectionHeader
              title={locale === 'hi' ? 'मेरी हालिया शिकायतें' : 'My Recent Complaints'}
              icon={<LuClipboardList size={ICON_SIZES.md} strokeWidth={ICON_STROKE_WIDTH} />}
              action={
                <Box
                  asChild
                  fontSize="sm"
                  fontWeight="semibold"
                  color="action.primary"
                  textDecoration="none"
                  _hover={{ textDecoration: 'underline' }}
                >
                  <Link to={ROUTES.CITIZEN.COMPLAINTS}>{tCommon('viewAll')} →</Link>
                </Box>
              }
            />
            <SimpleGrid columns={{ base: 1, md: 3 }} gap="4">
              {data.recentComplaints.slice(0, 3).map((cmp) => {
                const cmpStatus = getComplaintStatusMeta(cmp.status);
                return (
                  <BaseCard key={cmp.id}>
                    <Stack gap="2">
                      <HStack justifyContent="space-between" gap="2">
                        <Text fontSize="xs" fontWeight="700" color="#075A95">
                          {cmp.ticketNumber}
                        </Text>
                        <Badge bg="#E4F3FF" color="#075A95" size="sm" borderRadius="full" px="2">
                          {cmpStatus.label[locale]}
                        </Badge>
                      </HStack>
                      <Text fontSize="sm" fontWeight="700" color="#191D20">
                        {cmp.title}
                      </Text>
                      <Link
                        to={ROUTES.CITIZEN.COMPLAINT_DETAIL(cmp.id)}
                        style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#075A95' }}
                      >
                        {locale === 'hi' ? 'स्थिति ट्रैक करें →' : 'Track Complaint →'}
                      </Link>
                    </Stack>
                  </BaseCard>
                );
              })}
            </SimpleGrid>
          </Stack>
        ) : null}

        {/* Section E: Government Schemes (2-col Desktop / 1-col Mobile — PDF Pages 01 & 14) */}
        <Stack gap="3">
          <SectionHeader
            title={tCitizen('schemesHighlightTitle')}
            icon={<LuAward size={ICON_SIZES.md} strokeWidth={ICON_STROKE_WIDTH} />}
            action={
              <Box
                asChild
                fontSize="sm"
                fontWeight="semibold"
                color="action.primary"
                textDecoration="none"
                _hover={{ textDecoration: 'underline' }}
              >
                <Link to={ROUTES.CITIZEN.SCHEMES}>{tCommon('viewAll')} →</Link>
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
                      <Link to={ROUTES.CITIZEN.SCHEME_DETAIL(scheme.id)}>
                        <span>{tCitizen('checkEligibility')}</span>
                        <LuArrowRight size={14} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
                      </Link>
                    </Box>
                  </Stack>
                </BaseCard>
              );
            })}
          </SimpleGrid>
        </Stack>

        {/* Section F: Village Progress & Statistics (DashboardStatCard 140deg Tint Cards) */}
        <Stack gap="3">
          <SectionHeader
            title={tCitizen('villageStatsTitle')}
            icon={<LuBuilding2 size={ICON_SIZES.md} strokeWidth={ICON_STROKE_WIDTH} />}
            action={
              <Box
                asChild
                fontSize="sm"
                fontWeight="700"
                color="#075A95"
                textDecoration="none"
                _hover={{ textDecoration: 'underline', color: '#064979' }}
              >
                <Link to={ROUTES.CITIZEN.VILLAGE_PROFILE}>{tNav('villageProfile')} →</Link>
              </Box>
            }
          />
          <SimpleGrid columns={{ base: 2, sm: 3, lg: 5 }} gap={{ base: '3', md: '4' }}>
            {villageStats.map((stat) => (
              <DashboardStatCard
                key={stat.id}
                title={stat.label}
                value={stat.value}
                tone={stat.tone}
                iconKey={stat.iconKey}
                href={ROUTES.CITIZEN.VILLAGE_PROFILE}
              />
            ))}
          </SimpleGrid>
        </Stack>

        {/* Section G: Panchayat Representatives (3-col Desktop / 1-col Mobile — PDF Pages 01 & 14) */}
        <Stack gap="3">
          <SectionHeader
            title={tCitizen('panchayatRepsTitle')}
            icon={<LuUserCheck size={ICON_SIZES.md} strokeWidth={ICON_STROKE_WIDTH} />}
            action={
              <Box
                asChild
                fontSize="sm"
                fontWeight="semibold"
                color="action.primary"
                textDecoration="none"
                _hover={{ textDecoration: 'underline' }}
              >
                <Link to={ROUTES.CITIZEN.MEMBERS}>{tCommon('viewAll')} →</Link>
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
                      <LuCircleCheck size={18} strokeWidth={ICON_STROKE_WIDTH} />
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
                      <LuPhone size={12} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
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
                      <Link to={ROUTES.CITIZEN.MEMBER_DETAIL(member.id)}>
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
            icon={<LuStore size={ICON_SIZES.md} strokeWidth={ICON_STROKE_WIDTH} />}
          />
          <SimpleGrid columns={{ base: 1, md: 3 }} gap="4">
            {[
              {
                key: 'projects' as const,
                title: tNav('projects'),
                desc:
                  locale === 'hi'
                    ? 'गांव के निर्माण कार्यों, बजट व प्रगति की पारदर्शी जानकारी'
                    : 'Transparent budget and progress of village development works',
                cta: tCommon('viewAll'),
                href: ROUTES.CITIZEN.PROJECTS,
              },
              {
                key: 'localServices' as const,
                title: tNav('localServices'),
                desc:
                  locale === 'hi'
                    ? 'इलेक्ट्रीशियन, प्लंबर, मेडिकल व स्थानीय सेवा प्रदाता खोजें'
                    : 'Find verified local electricians, plumbers, and shops',
                cta: tCommon('viewAll'),
                href: ROUTES.CITIZEN.LOCAL_SERVICES,
              },
              {
                key: 'villageProfile' as const,
                title: tNav('villageProfile'),
                desc:
                  locale === 'hi'
                    ? 'ग्राम जनसंख्या, सुविधाएं, कार्यालय समय एवं संपर्क विवरण'
                    : 'Village demographics, facilities, and office info',
                cta: tCommon('readMore'),
                href: ROUTES.CITIZEN.VILLAGE_PROFILE,
              },
            ].map((srv) => (
              <BaseCard key={srv.key}>
                <Stack gap="3" h="full" justifyContent="space-between">
                  <Stack gap="2.5">
                    <KPIIcon iconKey={srv.key} size={46} iconSize={24} />
                    <Text as="h3" fontSize="1.125rem" fontWeight="700" color="#191D20">
                      {srv.title}
                    </Text>
                    <Text fontSize="0.9375rem" color="#344553" lineHeight="1.55">
                      {srv.desc}
                    </Text>
                  </Stack>
                  <Box
                    asChild
                    display="inline-flex"
                    alignItems="center"
                    gap="1"
                    fontSize="0.875rem"
                    fontWeight="700"
                    color="#075A95"
                    textDecoration="none"
                    _hover={{ textDecoration: 'underline', color: '#064979' }}
                  >
                    <Link to={srv.href}>
                      <span>{srv.cta}</span>
                      <LuArrowRight size={14} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
                    </Link>
                  </Box>
                </Stack>
              </BaseCard>
            ))}
          </SimpleGrid>
        </Stack>
      </Stack>

      <CitizenLoginModal {...modalProps} />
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
            <Link to={item.href}>
              <Text textStyle="bodySmall">{item.label}</Text>
            </Link>
          </Box>
        ))}
      </HStack>
    </Stack>
  );
}
