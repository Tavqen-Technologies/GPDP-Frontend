import { Badge, Box, chakra, Flex, Grid, HStack, SimpleGrid, Stack, Text } from '@chakra-ui/react';
import { useQuery } from '@tanstack/react-query';
import {
  LuArrowRight,
  LuAward,
  LuBell,
  LuBookOpen,
  LuBuilding2,
  LuCalendar,
  LuCircleCheck,
  LuChevronRight,
  LuClipboardList,
  LuClock,
  LuFilePenLine,
  LuFileText,
  LuGraduationCap,
  LuHeartPulse,
  LuHouse,
  LuLandmark,
  LuMapPin,
  LuMegaphone,
  LuPaperclip,
  LuPhone,
  LuSearch,
  LuStore,
  LuUserCheck,
  LuUsers,
  LuWrench,
} from 'react-icons/lu';
import { Link } from 'react-router-dom';
import { useLocale, useTranslations } from '@/i18n/I18nContext';
import { type ReactNode, useState } from 'react';
import { RepresentativeAvatar } from '@/components/common/RepresentativeAvatar';
import { ResponsiveContainer } from '@/components/common/responsive-container';
import { HeroCarousel } from '@/components/home/HeroCarousel';
import { HomeSearchActions } from '@/components/home/HomeSearchActions';
import { HomeSectionHeading } from '@/components/home/HomeSectionHeading';
import { ErrorState } from '@/components/feedback/error-state';
import { CardSkeleton } from '@/components/feedback/skeletons';
import { AppButton, AppLinkButton } from '@/components/ui/button';
import {
  NOTICE_CATEGORY_LABELS,
  PROJECT_STATUS_LABELS,
  SCHEME_CATEGORY_LABELS,
  getComplaintStatusMeta,
} from '@/constants/citizen.constants';
import { ROUTES } from '@/config/routes.config';
import { CitizenLoginModal } from '@/features/auth';
import { useCitizenAuthGuard, useDebounce } from '@/hooks';
import { QUERY_KEYS } from '@/lib/query-keys';
import { useMocksReady } from '@/mocks/MockProvider';
import { useAuthStore } from '@/store';
import {
  CITIZEN_PASTEL_BADGES,
  type CitizenPastelTone,
  ICON_STROKE_WIDTH,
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

const SCHEME_IMAGE_BY_CATEGORY: Partial<Record<Scheme['category'], string>> = {
  AGRICULTURE: '/images/carousel/government-schemes.webp',
  FARMER: '/images/carousel/government-schemes.webp',
  HOUSING: '/images/carousel/development-works.webp',
  RURAL_DEVELOPMENT: '/images/carousel/development-works.webp',
  DIGITAL_SERVICES: '/images/carousel/digital-services.webp',
  EMPLOYMENT: '/images/carousel/development-works.webp',
  MGNREGA: '/images/carousel/development-works.webp',
};

const HOME_CARD_PROPS = {
  bg: '#FFFFFF',
  borderRadius: '12px',
  borderWidth: '1px',
  borderColor: '#E2E8F0',
  boxShadow: '0 2px 8px rgba(18, 54, 91, 0.04)',
} as const;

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
      <Box bg="#FAF9F3" minH="60vh" py="6">
        <ResponsiveContainer>
          <Stack gap="6">
            <CardSkeleton count={3} />
            <CardSkeleton count={3} />
          </Stack>
        </ResponsiveContainer>
      </Box>
    );
  }

  if (dashboardQuery.isError || !dashboardQuery.data?.data) {
    return (
      <Box bg="#FAF9F3" minH="60vh" py="6">
        <ResponsiveContainer>
          <ErrorState
            title={tErrors('genericTitle')}
            description={tErrors('genericDescription')}
            retryLabel={tCommon('retry')}
            onRetry={() => void dashboardQuery.refetch()}
          />
        </ResponsiveContainer>
      </Box>
    );
  }

  const data = dashboardQuery.data.data;
  const village = data.village;
  const searchResults = searchQuery.data?.data;

  const quickServices: Array<{
    id: string;
    icon: ReactNode;
    iconBg: string;
    iconColor: string;
    title: string;
    description: string;
    href: string;
    requiresAuth?: boolean;
  }> = [
    {
      id: 'qs-complaint-new',
      icon: <LuFilePenLine size={22} strokeWidth={ICON_STROKE_WIDTH} />,
      iconBg: '#FFF3E5',
      iconColor: '#E87919',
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
      icon: <LuSearch size={22} strokeWidth={ICON_STROKE_WIDTH} />,
      iconBg: '#EAF2F8',
      iconColor: '#12365B',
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
      icon: <LuMegaphone size={22} strokeWidth={ICON_STROKE_WIDTH} />,
      iconBg: '#FEF2F2',
      iconColor: '#C2410C',
      title: locale === 'hi' ? 'डिजिटल सूचना पटल' : 'Digital Notice Board',
      description:
        locale === 'hi'
          ? 'पंचायत आदेश, नोटिस और मुनादी पढ़ें।'
          : 'Official Panchayat orders, notices, and announcements.',
      href: ROUTES.CITIZEN.NOTICES,
    },
    {
      id: 'qs-gram-sabha',
      icon: <LuUsers size={22} strokeWidth={ICON_STROKE_WIDTH} />,
      iconBg: '#E9F5EC',
      iconColor: '#27833B',
      title: locale === 'hi' ? 'ग्राम सभा' : 'Gram Sabha',
      description:
        locale === 'hi'
          ? 'आगामी बैठक, एजेंडा और पिछले निर्णय देखें।'
          : 'Upcoming meetings, agenda items, suggestions, and decisions.',
      href: ROUTES.CITIZEN.GRAM_SABHA,
    },
    {
      id: 'qs-projects',
      icon: <LuBuilding2 size={22} strokeWidth={ICON_STROKE_WIDTH} />,
      iconBg: '#EAF2F8',
      iconColor: '#12365B',
      title: locale === 'hi' ? 'विकास कार्य' : 'Development Works',
      description:
        locale === 'hi'
          ? 'गांव के निर्माण कार्यों, बजट व प्रगति की पारदर्शी जानकारी।'
          : 'Transparent budget and progress of village development works.',
      href: ROUTES.CITIZEN.PROJECTS,
    },
    {
      id: 'qs-documents',
      icon: <LuBookOpen size={22} strokeWidth={ICON_STROKE_WIDTH} />,
      iconBg: '#F3EEFF',
      iconColor: '#5B21B6',
      title: locale === 'hi' ? 'दस्तावेज़ पुस्तकालय' : 'Document Library',
      description:
        locale === 'hi'
          ? 'आवेदन प्रपत्र, शासकीय आदेश व पंचायत अभिलेख डाउनलोड करें।'
          : 'Download forms, government orders, and Panchayat records.',
      href: ROUTES.CITIZEN.DOCUMENTS,
    },
    {
      id: 'qs-schemes',
      icon: <LuAward size={22} strokeWidth={ICON_STROKE_WIDTH} />,
      iconBg: '#FFF3E5',
      iconColor: '#C9610D',
      title: locale === 'hi' ? 'सरकारी योजनाएं' : 'Government Schemes',
      description:
        locale === 'hi'
          ? 'किसान, आवास, पेंशन और छात्रवृत्ति की जानकारी।'
          : 'Information on farmer, housing, pension, and student schemes.',
      href: ROUTES.CITIZEN.SCHEMES,
    },
    {
      id: 'qs-members',
      icon: <LuUserCheck size={22} strokeWidth={ICON_STROKE_WIDTH} />,
      iconBg: '#E9F5EC',
      iconColor: '#27833B',
      title: locale === 'hi' ? 'पंचायत प्रतिनिधि' : 'Panchayat Members',
      description:
        locale === 'hi'
          ? 'अपने वार्ड के प्रतिनिधि और पंचायत कार्यालय से संपर्क करें।'
          : 'Connect with your ward representative and Panchayat office.',
      href: ROUTES.CITIZEN.MEMBERS,
    },
  ];

  const summaryCards: Array<{
    id: string;
    label: string;
    value: string;
    icon: ReactNode;
    iconBg: string;
    iconColor: string;
    href: string;
  }> = [
    {
      id: 'total-complaints',
      label: locale === 'hi' ? 'कुल शिकायतें' : 'Total Complaints',
      value: formatNumber(data.summary.totalComplaintsCount ?? 0),
      icon: <LuClipboardList size={22} strokeWidth={ICON_STROKE_WIDTH} />,
      iconBg: '#EAF2F8',
      iconColor: '#12365B',
      href: ROUTES.CITIZEN.COMPLAINTS,
    },
    {
      id: 'pending-complaints',
      label: locale === 'hi' ? 'लंबित शिकायतें' : 'Pending Complaints',
      value: formatNumber(data.summary.pendingComplaintsCount ?? data.summary.openComplaintsCount),
      icon: <LuClock size={22} strokeWidth={ICON_STROKE_WIDTH} />,
      iconBg: '#FFF3E5',
      iconColor: '#E87919',
      href: ROUTES.CITIZEN.COMPLAINTS,
    },
    {
      id: 'resolved-complaints',
      label: locale === 'hi' ? 'निराकृत शिकायतें' : 'Resolved Complaints',
      value: formatNumber(data.summary.resolvedComplaintsCount ?? 0),
      icon: <LuCircleCheck size={22} strokeWidth={ICON_STROKE_WIDTH} />,
      iconBg: '#E9F5EC',
      iconColor: '#27833B',
      href: ROUTES.CITIZEN.COMPLAINTS,
    },
    {
      id: 'unread-notifications',
      label: locale === 'hi' ? 'अपठित अधिसूचनाएं' : 'Unread Notifications',
      value: formatNumber(data.summary.unreadNotificationsCount),
      icon: <LuBell size={22} strokeWidth={ICON_STROKE_WIDTH} />,
      iconBg: '#EEF2FF',
      iconColor: '#4338CA',
      href: ROUTES.CITIZEN.NOTIFICATIONS,
    },
  ];

  const villageStats: Array<{
    id: string;
    value: string;
    label: string;
    icon: ReactNode;
    iconBg: string;
    iconColor: string;
  }> = [
    {
      id: 'population',
      value: formatNumber(village.population),
      label: locale === 'hi' ? 'आबादी' : 'Population',
      icon: <LuUsers size={22} strokeWidth={ICON_STROKE_WIDTH} />,
      iconBg: '#EAF2F8',
      iconColor: '#12365B',
    },
    {
      id: 'families',
      value: formatNumber(village.families),
      label: locale === 'hi' ? 'परिवार' : 'Families',
      icon: <LuHouse size={22} strokeWidth={ICON_STROKE_WIDTH} />,
      iconBg: '#FFF3E5',
      iconColor: '#E87919',
    },
    {
      id: 'wards',
      value: formatNumber(village.totalWards),
      label: locale === 'hi' ? 'वार्ड' : 'Wards',
      icon: <LuMapPin size={22} strokeWidth={ICON_STROKE_WIDTH} />,
      iconBg: '#F3EEFF',
      iconColor: '#6D28D9',
    },
    {
      id: 'schools',
      value: formatNumber(village.schoolsCount),
      label: locale === 'hi' ? 'स्कूल' : 'Schools',
      icon: <LuGraduationCap size={22} strokeWidth={ICON_STROKE_WIDTH} />,
      iconBg: '#E9F5EC',
      iconColor: '#27833B',
    },
    {
      id: 'anganwadi',
      value: formatNumber(village.anganwadiCount),
      label: locale === 'hi' ? 'आंगनवाड़ी' : 'Anganwadi',
      icon: <LuHeartPulse size={22} strokeWidth={ICON_STROKE_WIDTH} />,
      iconBg: '#FEF2F2',
      iconColor: '#B91C1C',
    },
  ];

  const heroLeftContent = (
    <Stack gap="4" alignItems="flex-start">
      <HStack gap="2" flexWrap="wrap">
        <Badge
          bg="#FFF3E5"
          color="#9A4205"
          borderWidth="1px"
          borderColor="#F5D0AD"
          borderRadius="full"
          px="3"
          py="1"
          fontSize="0.75rem"
          fontWeight="700"
        >
          <HStack gap="1.5">
            <LuLandmark size={13} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
            <span>
              {village.name[locale]}, {village.district[locale]}
            </span>
          </HStack>
        </Badge>

        {isAuthenticated && user ? (
          <Badge
            bg="#E9F5EC"
            color="#1E6A2F"
            borderWidth="1px"
            borderColor="#C6E6CE"
            borderRadius="full"
            px="3"
            py="1"
            fontSize="0.75rem"
            fontWeight="700"
          >
            {tCitizen('welcomeGreeting', { name: user.fullName })} •{' '}
            {tCitizen('wardBadge', { ward: user.wardNumber ?? '01' })}
          </Badge>
        ) : null}
      </HStack>

      <Stack gap="2">
        <Text
          as="h1"
          fontSize={{ base: '1.75rem', sm: '2.125rem', lg: '2.5rem' }}
          fontWeight="800"
          color="#12365B"
          lineHeight="1.2"
          letterSpacing="-0.02em"
        >
          {tCitizen('heroHeadline', { village: village.name[locale] })}
        </Text>

        <HStack gap="0" h="4px" w="76px" borderRadius="full" overflow="hidden" aria-hidden="true">
          <Box flex="1" h="full" bg="#E87919" />
          <Box flex="1" h="full" bg="#FFFFFF" borderY="0.5px solid #E2E8F0" />
          <Box flex="1" h="full" bg="#27833B" />
        </HStack>

        <Text fontSize={{ base: '0.9375rem', md: '1.0625rem' }} fontWeight="600" color="#E87919">
          {tCitizen('heroTagline')}
        </Text>

        <Text
          fontSize={{ base: '0.875rem', md: '0.96875rem' }}
          color="#475569"
          lineHeight="1.65"
          maxW="560px"
        >
          {tCitizen('heroDescription')}
        </Text>
      </Stack>

      <Box w="full" pt="1">
        <HomeSearchActions
          variant="hero"
          locale={locale}
          searchInput={searchInput}
          onSearchChange={setSearchInput}
          debouncedQuery={debouncedQuery}
          isSearching={searchQuery.isFetching}
          searchResults={searchResults}
          onProtectedAction={requireAuth}
          SearchResultGroupComponent={SearchResultGroup}
        />
      </Box>
    </Stack>
  );

  return (
    <Box
      w="full"
      position="relative"
      overflow="hidden"
      bg="#FAF9F3"
      style={{
        backgroundImage:
          'linear-gradient(180deg, #FFF3E5 0%, #FDF8F0 240px, #FAF9F3 520px, #FAF9F3 82%, #EAF2F8 100%)',
      }}
    >
      {/* Decorative Minimal Curved Wave Layer — Top Warm Saffron Cream */}
      <Box
        position="absolute"
        top="0"
        insetInline="0"
        h={{ base: '220px', md: '300px' }}
        pointerEvents="none"
        aria-hidden="true"
        zIndex={0}
      >
        <svg
          viewBox="0 0 1440 300"
          fill="none"
          preserveAspectRatio="none"
          style={{ width: '100%', height: '100%', display: 'block' }}
        >
          <path
            d="M0 0H1440V140C1220 225 960 110 680 165C410 218 190 150 0 210V0Z"
            fill="#FFEBD3"
            fillOpacity="0.45"
          />
          <path
            d="M0 0H1440V95C1190 170 890 60 600 118C320 175 150 105 0 145V0Z"
            fill="#FFF7EC"
            fillOpacity="0.65"
          />
        </svg>
      </Box>

      {/* Subtle Mid-Page Curved Soft Wave */}
      <Box
        position="absolute"
        top="38%"
        insetInline="0"
        h="280px"
        pointerEvents="none"
        aria-hidden="true"
        zIndex={0}
      >
        <svg
          viewBox="0 0 1440 280"
          fill="none"
          preserveAspectRatio="none"
          style={{ width: '100%', height: '100%', display: 'block' }}
        >
          <path
            d="M0 120C280 40 580 180 880 110C1140 50 1320 120 1440 90V280H0V120Z"
            fill="#FFF3E5"
            fillOpacity="0.4"
          />
        </svg>
      </Box>

      {/* Main Content Layers */}
      <Box position="relative" zIndex={1}>
        {/* Section 1: Redesigned Two-Column Hero with Existing Carousel */}
        <HeroCarousel locale={locale} leftContent={heroLeftContent} />

        <ResponsiveContainer py={{ base: 3, md: 5 }}>
          <Stack gap={{ base: 7, md: 9 }}>
            {/* Section 2: Important Announcement Bar (Soft Orange) */}
            <AnnouncementTickerBar
              notices={data.latestNotices}
              importantAnnouncement={data.importantAnnouncement}
              locale={locale}
            />

            {/* Section 3: Authenticated Citizen Summary Cards */}
            {isAuthenticated ? (
              <SimpleGrid columns={{ base: 2, lg: 4 }} gap={{ base: '3', md: '4' }}>
                {summaryCards.map((card) => (
                  <Box
                    key={card.id}
                    asChild
                    display="block"
                    textDecoration="none"
                    h="full"
                  >
                    <Link to={card.href}>
                      <Box
                        {...HOME_CARD_PROPS}
                        p={{ base: '3.5', md: '4.5' }}
                        h="full"
                        transition="border-color 160ms ease, box-shadow 160ms ease, transform 160ms ease"
                        _hover={{
                          borderColor: '#12365B',
                          boxShadow: '0 6px 18px rgba(18, 54, 91, 0.08)',
                          transform: 'translateY(-1px)',
                        }}
                      >
                        <HStack gap={{ base: '2.5', md: '3.5' }} alignItems="center">
                          <Flex
                            w={{ base: '42px', md: '48px' }}
                            h={{ base: '42px', md: '48px' }}
                            borderRadius="10px"
                            bg={card.iconBg}
                            color={card.iconColor}
                            alignItems="center"
                            justifyContent="center"
                            flexShrink={0}
                            aria-hidden="true"
                          >
                            {card.icon}
                          </Flex>
                          <Stack gap="0.5" minW="0">
                            <Text
                              fontSize={{ base: '0.75rem', md: '0.8125rem' }}
                              fontWeight="600"
                              color="#667085"
                              lineHeight="1.35"
                            >
                              {card.label}
                            </Text>
                            <Text
                              fontSize={{ base: '1.375rem', md: '1.75rem' }}
                              fontWeight="800"
                              color="#12365B"
                              lineHeight="1.15"
                            >
                              {card.value}
                            </Text>
                          </Stack>
                        </HStack>
                      </Box>
                    </Link>
                  </Box>
                ))}
              </SimpleGrid>
            ) : null}

            {/* Section 4: Quick Citizen Services (4x2 Rectangular Cards on Desktop) */}
            <Box id="citizen-services" scrollMarginTop="88px" as="section">
              <Stack gap="4">
                <HomeSectionHeading
                  title={tCitizen('quickServicesTitle')}
                  icon={<LuLandmark size={18} strokeWidth={ICON_STROKE_WIDTH} />}
                  action={
                    <Box
                      asChild
                      display="inline-flex"
                      alignItems="center"
                      gap="1"
                      fontSize="0.875rem"
                      fontWeight="700"
                      color="#12365B"
                      textDecoration="none"
                      _hover={{ color: '#E87919', textDecoration: 'underline' }}
                    >
                      <Link to={ROUTES.CITIZEN.SERVICES}>
                        <span>{tCitizen('allServices')}</span>
                        <LuArrowRight size={14} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
                      </Link>
                    </Box>
                  }
                />

                <SimpleGrid columns={{ base: 1, sm: 2, lg: 4 }} gap={{ base: '3', md: '4' }}>
                  {quickServices.map((item) => (
                    <Box
                      key={item.id}
                      asChild
                      display="block"
                      textDecoration="none"
                      h="full"
                      _focusVisible={{
                        outline: '3px solid #12365B',
                        outlineOffset: '2px',
                        borderRadius: '12px',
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
                        <Flex
                          {...HOME_CARD_PROPS}
                          p="4"
                          gap="3.5"
                          alignItems="flex-start"
                          h="full"
                          transition="border-color 160ms ease, box-shadow 160ms ease, transform 160ms ease"
                          _hover={{
                            borderColor: '#E87919',
                            boxShadow: '0 8px 20px rgba(18, 54, 91, 0.08)',
                            transform: 'translateY(-2px)',
                          }}
                        >
                          <Flex
                            w="44px"
                            h="44px"
                            borderRadius="10px"
                            bg={item.iconBg}
                            color={item.iconColor}
                            alignItems="center"
                            justifyContent="center"
                            flexShrink={0}
                            aria-hidden="true"
                          >
                            {item.icon}
                          </Flex>
                          <Stack gap="1" minW="0" flex="1">
                            <Text
                              as="h3"
                              fontSize="0.9375rem"
                              fontWeight="700"
                              color="#12365B"
                              lineHeight="1.35"
                            >
                              {item.title}
                            </Text>
                            <Text fontSize="0.8125rem" color="#667085" lineHeight="1.45">
                              {item.description}
                            </Text>
                          </Stack>
                        </Flex>
                      </Link>
                    </Box>
                  ))}
                </SimpleGrid>
              </Stack>
            </Box>

            {/* Section 5: Upcoming Gram Sabha & Latest Notices (Balanced 2-Col Split) */}
            <SimpleGrid columns={{ base: 1, lg: 2 }} gap="5">
              {/* Upcoming Gram Sabha */}
              <Flex
                {...HOME_CARD_PROPS}
                p={{ base: '4', md: '5' }}
                direction="column"
                justifyContent="space-between"
                gap="4"
              >
                <Stack gap="4">
                  <HomeSectionHeading
                    title={tCitizen('upcomingGramSabha')}
                    icon={<LuCalendar size={18} strokeWidth={ICON_STROKE_WIDTH} />}
                  />

                  <Box
                    borderRadius="10px"
                    overflow="hidden"
                    borderWidth="1px"
                    borderColor="#E2E8F0"
                    bg="#FAF9F3"
                  >
                    <chakra.img
                      src="/images/carousel/gram-sabha.webp"
                      alt={
                        locale === 'hi'
                          ? 'ग्राम सभा बैठक का दृश्य'
                          : 'Gram Sabha meeting community illustration'
                      }
                      w="100%"
                      h={{ base: '150px', md: '175px' }}
                      objectFit="cover"
                      objectPosition="center"
                      loading="lazy"
                      decoding="async"
                    />
                  </Box>

                  {data.upcomingMeeting ? (
                    <Stack gap="2.5">
                      <Text as="h3" fontSize="1.0625rem" fontWeight="700" color="#12365B">
                        {data.upcomingMeeting.title[locale]}
                      </Text>

                      <HStack gap="4" flexWrap="wrap" fontSize="0.8125rem" color="#475569">
                        <HStack gap="1.5">
                          <LuClock size={14} color="#E87919" aria-hidden="true" />
                          <Text fontWeight="600" color="#172B3A">
                            {formatDate(data.upcomingMeeting.scheduledAt, { locale })} •{' '}
                            {formatTime(data.upcomingMeeting.scheduledAt, { locale })}
                          </Text>
                        </HStack>
                        <HStack gap="1.5">
                          <LuMapPin size={14} color="#27833B" aria-hidden="true" />
                          <Text>{data.upcomingMeeting.venue[locale]}</Text>
                        </HStack>
                      </HStack>

                      <Box
                        bg="#FAF9F3"
                        borderRadius="10px"
                        borderWidth="1px"
                        borderColor="#E2E8F0"
                        p="3"
                      >
                        <Text fontSize="0.75rem" fontWeight="700" color="#12365B" mb="1">
                          {locale === 'hi' ? 'चर्चा के मुख्य विषय' : 'Key Agenda Topics'}
                        </Text>
                        <Text fontSize="0.84375rem" color="#475569" lineHeight="1.55">
                          {data.upcomingMeeting.agenda[locale]}
                        </Text>
                      </Box>
                    </Stack>
                  ) : null}
                </Stack>

                {data.upcomingMeeting ? (
                  <HStack gap="2.5" flexWrap="wrap">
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
              </Flex>

              {/* Latest Notices */}
              <Box {...HOME_CARD_PROPS} p={{ base: '4', md: '5' }}>
                <Stack gap="4" h="full">
                  <HomeSectionHeading
                    title={tCitizen('latestNotices')}
                    icon={<LuFileText size={18} strokeWidth={ICON_STROKE_WIDTH} />}
                    action={
                      <Box
                        asChild
                        display="inline-flex"
                        alignItems="center"
                        gap="1"
                        fontSize="0.875rem"
                        fontWeight="700"
                        color="#12365B"
                        textDecoration="none"
                        _hover={{ color: '#E87919', textDecoration: 'underline' }}
                      >
                        <Link to={ROUTES.CITIZEN.NOTICES}>
                          <span>{tCommon('viewAll')}</span>
                          <LuChevronRight size={15} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
                        </Link>
                      </Box>
                    }
                  />

                  <Stack gap="3" flex="1">
                    {data.latestNotices.map((notice) => {
                      const tone = NOTICE_CATEGORY_TONE[notice.category];
                      const pillStyle = CITIZEN_PASTEL_BADGES[tone];

                      return (
                        <Box
                          key={notice.id}
                          p="3.5"
                          borderRadius="10px"
                          borderWidth="1px"
                          borderColor="#E2E8F0"
                          bg="#FAF9F3"
                          transition="border-color 150ms ease, background-color 150ms ease"
                          _hover={{ borderColor: '#12365B', bg: '#FFFFFF' }}
                        >
                          <Stack gap="1.5">
                            <HStack justifyContent="space-between" flexWrap="wrap" gap="2">
                              <Badge
                                bg={pillStyle.bg}
                                color={pillStyle.color}
                                size="sm"
                                borderRadius="full"
                                px="2.5"
                              >
                                {NOTICE_CATEGORY_LABELS[notice.category][locale]}
                              </Badge>
                              <HStack gap="1.5" color="#667085">
                                {notice.attachmentType !== 'NONE' ? (
                                  <LuPaperclip
                                    size={13}
                                    strokeWidth={ICON_STROKE_WIDTH}
                                    aria-hidden="true"
                                  />
                                ) : null}
                                <Text fontSize="0.75rem">
                                  {formatDate(notice.publishedAt, { locale })}
                                </Text>
                              </HStack>
                            </HStack>

                            <Box
                              asChild
                              fontWeight="700"
                              fontSize="0.9375rem"
                              color="#172B3A"
                              textDecoration="none"
                              lineHeight="1.45"
                              _hover={{ color: '#E87919', textDecoration: 'underline' }}
                            >
                              <Link to={ROUTES.CITIZEN.NOTICE_DETAIL(notice.id)}>
                                {notice.title[locale]}
                              </Link>
                            </Box>

                            <Text fontSize="0.75rem" color="#667085">
                              {notice.issuedBy[locale]}
                            </Text>
                          </Stack>
                        </Box>
                      );
                    })}
                  </Stack>
                </Stack>
              </Box>
            </SimpleGrid>

            {/* Section 6: Development Works */}
            {data.activeProjects && data.activeProjects.length > 0 ? (
              <Stack gap="4" as="section">
                <HomeSectionHeading
                  title={tNav('projects')}
                  icon={<LuBuilding2 size={18} strokeWidth={ICON_STROKE_WIDTH} />}
                  action={
                    <Box
                      asChild
                      display="inline-flex"
                      alignItems="center"
                      gap="1"
                      fontSize="0.875rem"
                      fontWeight="700"
                      color="#12365B"
                      textDecoration="none"
                      _hover={{ color: '#E87919', textDecoration: 'underline' }}
                    >
                      <Link to={ROUTES.CITIZEN.PROJECTS}>
                        <span>{tCommon('viewAll')}</span>
                        <LuArrowRight size={14} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
                      </Link>
                    </Box>
                  }
                />
                <SimpleGrid columns={{ base: 1, md: 2 }} gap="4">
                  {data.activeProjects.slice(0, 2).map((project) => {
                    const statusMeta = PROJECT_STATUS_LABELS[project.status];
                    const clampedPercent = Math.min(100, Math.max(0, project.progressPercent));
                    return (
                      <Box
                        key={project.id}
                        {...HOME_CARD_PROPS}
                        p={{ base: '4', md: '5' }}
                        transition="border-color 150ms ease, box-shadow 150ms ease"
                        _hover={{
                          borderColor: '#12365B',
                          boxShadow: '0 6px 18px rgba(18, 54, 91, 0.08)',
                        }}
                      >
                        <Stack gap="3">
                          <HStack justifyContent="space-between" flexWrap="wrap" gap="2">
                            <Badge
                              bg="#EAF2F8"
                              color="#12365B"
                              borderRadius="full"
                              px="2.5"
                              py="0.5"
                              fontSize="0.75rem"
                              fontWeight="700"
                            >
                              {statusMeta.label[locale]}
                            </Badge>
                            <Text fontSize="0.8125rem" fontWeight="700" color="#27833B">
                              {project.progressPercent}% {locale === 'hi' ? 'पूर्ण' : 'Complete'}
                            </Text>
                          </HStack>

                          <Text as="h3" fontSize="1rem" fontWeight="700" color="#172B3A" lineHeight="1.4">
                            {project.title[locale]}
                          </Text>

                          <Box
                            h="8px"
                            w="full"
                            bg="#E2E8F0"
                            borderRadius="full"
                            overflow="hidden"
                            role="progressbar"
                            aria-valuenow={clampedPercent}
                            aria-valuemin={0}
                            aria-valuemax={100}
                          >
                            <Box
                              h="full"
                              w={`${clampedPercent}%`}
                              bg={clampedPercent >= 100 ? '#27833B' : '#12365B'}
                              borderRadius="full"
                              transition="width 300ms ease"
                            />
                          </Box>

                          <Flex justifyContent="space-between" alignItems="center" pt="0.5">
                            <Text fontSize="0.75rem" color="#667085">
                              {tCommon('ward')} {project.wardNumber}
                            </Text>
                            <Box
                              asChild
                              display="inline-flex"
                              alignItems="center"
                              gap="1"
                              fontSize="0.8125rem"
                              fontWeight="700"
                              color="#12365B"
                              textDecoration="none"
                              _hover={{ color: '#E87919', textDecoration: 'underline' }}
                            >
                              <Link to={ROUTES.CITIZEN.PROJECT_DETAIL(project.id)}>
                                <span>{locale === 'hi' ? 'विवरण देखें' : 'View Details'}</span>
                                <LuArrowRight size={14} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
                              </Link>
                            </Box>
                          </Flex>
                        </Stack>
                      </Box>
                    );
                  })}
                </SimpleGrid>
              </Stack>
            ) : null}

            {/* Section 7: Authenticated Recent Complaints */}
            {isAuthenticated && data.recentComplaints && data.recentComplaints.length > 0 ? (
              <Stack gap="4" as="section">
                <HomeSectionHeading
                  title={locale === 'hi' ? 'मेरी हालिया शिकायतें' : 'My Recent Complaints'}
                  icon={<LuClipboardList size={18} strokeWidth={ICON_STROKE_WIDTH} />}
                  action={
                    <Box
                      asChild
                      display="inline-flex"
                      alignItems="center"
                      gap="1"
                      fontSize="0.875rem"
                      fontWeight="700"
                      color="#12365B"
                      textDecoration="none"
                      _hover={{ color: '#E87919', textDecoration: 'underline' }}
                    >
                      <Link to={ROUTES.CITIZEN.COMPLAINTS}>
                        <span>{tCommon('viewAll')}</span>
                        <LuArrowRight size={14} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
                      </Link>
                    </Box>
                  }
                />
                <SimpleGrid columns={{ base: 1, md: 3 }} gap="4">
                  {data.recentComplaints.slice(0, 3).map((cmp) => {
                    const cmpStatus = getComplaintStatusMeta(cmp.status);
                    return (
                      <Box
                        key={cmp.id}
                        {...HOME_CARD_PROPS}
                        p="4"
                        transition="border-color 150ms ease, box-shadow 150ms ease"
                        _hover={{
                          borderColor: '#12365B',
                          boxShadow: '0 6px 18px rgba(18, 54, 91, 0.08)',
                        }}
                      >
                        <Stack gap="2.5" h="full" justifyContent="space-between">
                          <Stack gap="2">
                            <HStack justifyContent="space-between" gap="2" flexWrap="wrap">
                              <Text fontSize="0.75rem" fontWeight="700" color="#12365B">
                                {cmp.ticketNumber}
                              </Text>
                              <Badge
                                bg="#FFF3E5"
                                color="#9A4205"
                                size="sm"
                                borderRadius="full"
                                px="2.5"
                              >
                                {cmpStatus.label[locale]}
                              </Badge>
                            </HStack>
                            <Text fontSize="0.9375rem" fontWeight="700" color="#172B3A" lineHeight="1.4">
                              {cmp.title}
                            </Text>
                          </Stack>
                          <Box
                            asChild
                            display="inline-flex"
                            alignItems="center"
                            gap="1"
                            fontSize="0.8125rem"
                            fontWeight="700"
                            color="#12365B"
                            textDecoration="none"
                            _hover={{ color: '#E87919', textDecoration: 'underline' }}
                          >
                            <Link to={ROUTES.CITIZEN.COMPLAINT_DETAIL(cmp.id)}>
                              <span>{locale === 'hi' ? 'स्थिति ट्रैक करें' : 'Track Complaint'}</span>
                              <LuArrowRight size={14} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
                            </Link>
                          </Box>
                        </Stack>
                      </Box>
                    );
                  })}
                </SimpleGrid>
              </Stack>
            ) : null}

            {/* Section 8: Featured Government Schemes (with right-side image) */}
            <Stack gap="4" as="section">
              <HomeSectionHeading
                title={tCitizen('schemesHighlightTitle')}
                icon={<LuAward size={18} strokeWidth={ICON_STROKE_WIDTH} />}
                action={
                  <Box
                    asChild
                    display="inline-flex"
                    alignItems="center"
                    gap="1"
                    fontSize="0.875rem"
                    fontWeight="700"
                    color="#12365B"
                    textDecoration="none"
                    _hover={{ color: '#E87919', textDecoration: 'underline' }}
                  >
                    <Link to={ROUTES.CITIZEN.SCHEMES}>
                      <span>{tCommon('viewAll')}</span>
                      <LuArrowRight size={14} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
                    </Link>
                  </Box>
                }
              />
              <SimpleGrid columns={{ base: 1, lg: 2 }} gap="4">
                {data.featuredSchemes.slice(0, 2).map((scheme) => {
                  const pillStyle = CITIZEN_PASTEL_BADGES[SCHEME_CATEGORY_TONE[scheme.category]];
                  const imageSrc =
                    SCHEME_IMAGE_BY_CATEGORY[scheme.category] ??
                    '/images/carousel/government-schemes.webp';

                  return (
                    <Box
                      key={scheme.id}
                      {...HOME_CARD_PROPS}
                      overflow="hidden"
                      transition="border-color 150ms ease, box-shadow 150ms ease"
                      _hover={{
                        borderColor: '#E87919',
                        boxShadow: '0 8px 20px rgba(18, 54, 91, 0.08)',
                      }}
                    >
                      <Grid
                        templateColumns={{ base: '1fr', sm: '1.45fr 1fr' }}
                        h="full"
                        alignItems="stretch"
                      >
                        <Flex direction="column" justifyContent="space-between" gap="3" p={{ base: '4', md: '5' }}>
                          <Stack gap="2">
                            <HStack flexWrap="wrap" gap="2">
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
                                fontSize="0.75rem"
                                fontWeight="700"
                                color="#9A4205"
                                bg="#FFF3E5"
                                borderWidth="1px"
                                borderColor="#F5D0AD"
                                px="2.5"
                                py="0.5"
                                borderRadius="full"
                              >
                                {scheme.benefitSummary[locale]}
                              </Text>
                            </HStack>

                            <Text as="h3" fontSize="1rem" fontWeight="700" color="#12365B" lineHeight="1.35">
                              {scheme.title[locale]}
                            </Text>

                            <Text fontSize="0.8125rem" color="#667085" lineHeight="1.5">
                              {scheme.summary[locale]}
                            </Text>
                          </Stack>

                          <Box pt="1">
                            <AppLinkButton
                              href={ROUTES.CITIZEN.SCHEME_DETAIL(scheme.id)}
                              size="sm"
                              variant="outline"
                            >
                              {tCitizen('checkEligibility')}
                            </AppLinkButton>
                          </Box>
                        </Flex>

                        <Box
                          bg="#FAF9F3"
                          borderTopWidth={{ base: '1px', sm: '0' }}
                          borderLeftWidth={{ base: '0', sm: '1px' }}
                          borderColor="#E2E8F0"
                          minH={{ base: '140px', sm: '100%' }}
                          overflow="hidden"
                        >
                          <chakra.img
                            src={imageSrc}
                            alt={scheme.title[locale]}
                            w="100%"
                            h="100%"
                            objectFit="cover"
                            objectPosition="center"
                            loading="lazy"
                            decoding="async"
                          />
                        </Box>
                      </Grid>
                    </Box>
                  );
                })}
              </SimpleGrid>
            </Stack>

            {/* Section 9: Village Statistics (5 Compact White Cards on Desktop) */}
            <Stack gap="4" as="section">
              <HomeSectionHeading
                title={tCitizen('villageStatsTitle')}
                icon={<LuBuilding2 size={18} strokeWidth={ICON_STROKE_WIDTH} />}
                action={
                  <Box
                    asChild
                    display="inline-flex"
                    alignItems="center"
                    gap="1"
                    fontSize="0.875rem"
                    fontWeight="700"
                    color="#12365B"
                    textDecoration="none"
                    _hover={{ color: '#E87919', textDecoration: 'underline' }}
                  >
                    <Link to={ROUTES.CITIZEN.VILLAGE_PROFILE}>
                      <span>{tNav('villageProfile')}</span>
                      <LuArrowRight size={14} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
                    </Link>
                  </Box>
                }
              />
              <SimpleGrid columns={{ base: 2, sm: 3, lg: 5 }} gap={{ base: '3', md: '4' }}>
                {villageStats.map((stat) => (
                  <Box
                    key={stat.id}
                    asChild
                    display="block"
                    textDecoration="none"
                    h="full"
                  >
                    <Link to={ROUTES.CITIZEN.VILLAGE_PROFILE}>
                      <Flex
                        {...HOME_CARD_PROPS}
                        direction="column"
                        alignItems="center"
                        justifyContent="center"
                        textAlign="center"
                        gap="2.5"
                        p={{ base: '4', md: '5' }}
                        h="full"
                        transition="border-color 150ms ease, transform 150ms ease, box-shadow 150ms ease"
                        _hover={{
                          borderColor: '#12365B',
                          transform: 'translateY(-2px)',
                          boxShadow: '0 6px 18px rgba(18, 54, 91, 0.08)',
                        }}
                      >
                        <Flex
                          w="48px"
                          h="48px"
                          borderRadius="12px"
                          bg={stat.iconBg}
                          color={stat.iconColor}
                          alignItems="center"
                          justifyContent="center"
                          aria-hidden="true"
                        >
                          {stat.icon}
                        </Flex>
                        <Stack gap="0.5">
                          <Text
                            fontSize={{ base: '1.375rem', md: '1.625rem' }}
                            fontWeight="800"
                            color="#12365B"
                            lineHeight="1.15"
                          >
                            {stat.value}
                          </Text>
                          <Text fontSize="0.8125rem" fontWeight="600" color="#667085">
                            {stat.label}
                          </Text>
                        </Stack>
                      </Flex>
                    </Link>
                  </Box>
                ))}
              </SimpleGrid>
            </Stack>

            {/* Section 10: Panchayat Representatives & Contacts (Dynamic Profile Photos) */}
            <Stack gap="4" as="section">
              <HomeSectionHeading
                title={tCitizen('panchayatRepsTitle')}
                icon={<LuUserCheck size={18} strokeWidth={ICON_STROKE_WIDTH} />}
                action={
                  <Box
                    asChild
                    display="inline-flex"
                    alignItems="center"
                    gap="1"
                    fontSize="0.875rem"
                    fontWeight="700"
                    color="#12365B"
                    textDecoration="none"
                    _hover={{ color: '#E87919', textDecoration: 'underline' }}
                  >
                    <Link to={ROUTES.CITIZEN.MEMBERS}>
                      <span>{tCommon('viewAll')}</span>
                      <LuArrowRight size={14} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
                    </Link>
                  </Box>
                }
              />
              <SimpleGrid columns={{ base: 1, md: 3 }} gap="4">
                {data.keyRepresentatives.map((member) => (
                  <Flex
                    key={member.id}
                    {...HOME_CARD_PROPS}
                    direction="column"
                    justifyContent="space-between"
                    gap="4"
                    p={{ base: '4', md: '5' }}
                    transition="border-color 150ms ease, box-shadow 150ms ease"
                    _hover={{
                      borderColor: '#12365B',
                      boxShadow: '0 8px 20px rgba(18, 54, 91, 0.08)',
                    }}
                  >
                    <Stack gap="3">
                      <HStack gap="3.5" alignItems="center">
                        <RepresentativeAvatar
                          src={member.profileImageUrl}
                          name={member.fullName}
                          initials={member.avatarInitials}
                          size="68px"
                          bg="#EAF2F8"
                          color="#12365B"
                          borderColor="#E2E8F0"
                          fontSize="1.125rem"
                        />
                        <Stack gap="0.5" minW="0" flex="1">
                          <Badge
                            bg="#FFF3E5"
                            color="#9A4205"
                            borderRadius="full"
                            px="2.5"
                            py="0.5"
                            w="fit-content"
                            fontSize="0.72rem"
                            fontWeight="700"
                          >
                            {member.designation[locale]}
                          </Badge>
                          <Text
                            as="h3"
                            fontSize="1.0625rem"
                            fontWeight="700"
                            color="#12365B"
                            lineHeight="1.35"
                            truncate
                          >
                            {member.fullName}
                          </Text>
                        </Stack>
                      </HStack>

                      <Stack gap="1.5" fontSize="0.8125rem" color="#475569">
                        {member.officeHours ? (
                          <HStack gap="2">
                            <LuClock size={14} color="#667085" aria-hidden="true" />
                            <Text>{member.officeHours}</Text>
                          </HStack>
                        ) : null}
                        <HStack gap="2">
                          <LuPhone size={14} color="#27833B" aria-hidden="true" />
                          <Text fontWeight="700" color="#172B3A">
                            {member.publicDeskContact}
                          </Text>
                        </HStack>
                      </Stack>
                    </Stack>

                    <HStack gap="2" flexWrap="wrap">
                      <AppLinkButton
                        href={`tel:${member.publicDeskContact.replace(/[^+\d]/g, '')}`}
                        size="sm"
                        variant="primary"
                        startIcon={<LuPhone size={14} strokeWidth={ICON_STROKE_WIDTH} />}
                      >
                        {locale === 'hi' ? 'संपर्क करें' : 'Contact'}
                      </AppLinkButton>
                      <AppLinkButton
                        href={ROUTES.CITIZEN.MEMBER_DETAIL(member.id)}
                        size="sm"
                        variant="outline"
                      >
                        {tCommon('readMore')}
                      </AppLinkButton>
                    </HStack>
                  </Flex>
                ))}
              </SimpleGrid>
            </Stack>

            {/* Section 11: Other Citizen Services (3 Clean Horizontal Cards) */}
            <Stack gap="4" as="section">
              <HomeSectionHeading
                title={tCitizen('otherServicesTitle')}
                icon={<LuStore size={18} strokeWidth={ICON_STROKE_WIDTH} />}
              />
              <SimpleGrid columns={{ base: 1, md: 3 }} gap="4">
                {[
                  {
                    key: 'projects',
                    icon: <LuBuilding2 size={22} strokeWidth={ICON_STROKE_WIDTH} />,
                    iconBg: '#EAF2F8',
                    iconColor: '#12365B',
                    title: tNav('projects'),
                    desc:
                      locale === 'hi'
                        ? 'गांव के निर्माण कार्यों, बजट व प्रगति की पारदर्शी जानकारी'
                        : 'Transparent budget and progress of village development works',
                    cta: tCommon('viewAll'),
                    href: ROUTES.CITIZEN.PROJECTS,
                  },
                  {
                    key: 'localServices',
                    icon: <LuWrench size={22} strokeWidth={ICON_STROKE_WIDTH} />,
                    iconBg: '#FFF3E5',
                    iconColor: '#E87919',
                    title: tNav('localServices'),
                    desc:
                      locale === 'hi'
                        ? 'इलेक्ट्रीशियन, प्लंबर, मेडिकल व स्थानीय सेवा प्रदाता खोजें'
                        : 'Find verified local electricians, plumbers, and shops',
                    cta: tCommon('viewAll'),
                    href: ROUTES.CITIZEN.LOCAL_SERVICES,
                  },
                  {
                    key: 'villageProfile',
                    icon: <LuLandmark size={22} strokeWidth={ICON_STROKE_WIDTH} />,
                    iconBg: '#E9F5EC',
                    iconColor: '#27833B',
                    title: tNav('villageProfile'),
                    desc:
                      locale === 'hi'
                        ? 'ग्राम जनसंख्या, सुविधाएं, कार्यालय समय एवं संपर्क विवरण'
                        : 'Village demographics, facilities, and office info',
                    cta: tCommon('readMore'),
                    href: ROUTES.CITIZEN.VILLAGE_PROFILE,
                  },
                ].map((srv) => (
                  <Flex
                    key={srv.key}
                    {...HOME_CARD_PROPS}
                    p={{ base: '4', md: '5' }}
                    gap="3.5"
                    alignItems="flex-start"
                    h="full"
                    transition="border-color 150ms ease, box-shadow 150ms ease"
                    _hover={{
                      borderColor: '#12365B',
                      boxShadow: '0 6px 18px rgba(18, 54, 91, 0.08)',
                    }}
                  >
                    <Flex
                      w="46px"
                      h="46px"
                      borderRadius="10px"
                      bg={srv.iconBg}
                      color={srv.iconColor}
                      alignItems="center"
                      justifyContent="center"
                      flexShrink={0}
                      aria-hidden="true"
                    >
                      {srv.icon}
                    </Flex>
                    <Flex direction="column" justifyContent="space-between" gap="3" flex="1" h="full">
                      <Stack gap="1">
                        <Text as="h3" fontSize="1rem" fontWeight="700" color="#12365B">
                          {srv.title}
                        </Text>
                        <Text fontSize="0.84375rem" color="#667085" lineHeight="1.5">
                          {srv.desc}
                        </Text>
                      </Stack>
                      <Box
                        asChild
                        display="inline-flex"
                        alignItems="center"
                        gap="1"
                        fontSize="0.8125rem"
                        fontWeight="700"
                        color="#12365B"
                        textDecoration="none"
                        _hover={{ color: '#E87919', textDecoration: 'underline' }}
                      >
                        <Link to={srv.href}>
                          <span>{srv.cta}</span>
                          <LuArrowRight size={14} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
                        </Link>
                      </Box>
                    </Flex>
                  </Flex>
                ))}
              </SimpleGrid>
            </Stack>
          </Stack>
        </ResponsiveContainer>

        {/* Smooth Pastel Blue Curved Wave Transition Into Footer (#EAF2F8) */}
        <Box w="full" h={{ base: '44px', md: '68px' }} mt={{ base: 6, md: 8 }} aria-hidden="true">
          <svg
            viewBox="0 0 1440 80"
            fill="none"
            preserveAspectRatio="none"
            style={{ width: '100%', height: '100%', display: 'block' }}
          >
            <path
              d="M0 36C260 4 560 72 880 34C1160 2 1320 44 1440 24V80H0V36Z"
              fill="#D9E8F5"
              fillOpacity="0.6"
            />
            <path
              d="M0 52C320 18 640 76 960 44C1190 22 1340 50 1440 38V80H0V52Z"
              fill="#EAF2F8"
            />
          </svg>
        </Box>
      </Box>

      <CitizenLoginModal {...modalProps} />
    </Box>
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
      <Text textStyle="caption" fontWeight="bold" color="#667085">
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
            bg="#EAF2F8"
            borderWidth="1px"
            borderColor="#CBD5E1"
            textDecoration="none"
            color="#12365B"
            _hover={{ bg: '#FFF3E5', borderColor: '#E87919' }}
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
