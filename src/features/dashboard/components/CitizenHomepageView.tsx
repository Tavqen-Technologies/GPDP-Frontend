'use client';

import { Badge, Box, Flex, HStack, SimpleGrid, Stack, Text } from '@chakra-ui/react';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowRight,
  Award,
  Building2,
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  FilePenLine,
  Landmark,
  Paperclip,
  Phone,
  Search,
  Store,
  UserCheck,
} from 'lucide-react';
import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';
import { VoiceInputButton } from '@/components/accessibility';
import { BaseCard } from '@/components/cards/base-card';
import { DashboardStatCard } from '@/components/cards/stat-card';
import { GradientIcon } from '@/components/common/GradientIcon';
import { KPIIcon } from '@/components/common/KPIIcon';
import { ResponsiveContainer } from '@/components/common/responsive-container';
import { SectionHeader } from '@/components/common/section-header';
import { SearchBar } from '@/components/data-display/search-bar';
import { ErrorState } from '@/components/feedback/error-state';
import { CardSkeleton } from '@/components/feedback/skeletons';
import { AppButton, AppLinkButton } from '@/components/ui/button';
import type { GpdpIconKey } from '@/config/icon.config';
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
  JIVNARA_SHADOWS,
  type KpiTone,
  TRANSLUCENT_SURFACES,
} from '@/theme';
import type { AppLocale, Notice, Scheme } from '@/types';
import { formatDate, formatTime } from '@/utils/format-date';
import { formatNumber } from '@/utils/format-number';
import { AnnouncementTickerBar } from './AnnouncementTickerBar';
import { RuralVillageHeroIllustration } from './RuralVillageHeroIllustration';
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

  const quickServices: Array<{
    id: string;
    iconKey: GpdpIconKey;
    title: string;
    description: string;
    href: string;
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
    },
    {
      id: 'qs-complaints-track',
      iconKey: 'trackComplaints',
      title: locale === 'hi' ? 'मेरी शिकायतें / स्थिति' : 'My Complaints / Track',
      description: isAuthenticated
        ? locale === 'hi'
          ? `अपनी शिकायत की स्थिति और कार्रवाई देखें (${data.summary.openComplaintsCount} सक्रिय)।`
          : `Track status and action updates (${data.summary.openComplaintsCount} active).`
        : locale === 'hi'
          ? 'लॉगिन करके अपनी शिकायत की स्थिति और कार्रवाई देखें।'
          : 'Sign in to check your complaint status and replies.',
      href: ROUTES.CITIZEN.COMPLAINTS,
    },
    {
      id: 'qs-notices',
      iconKey: 'notices',
      title: locale === 'hi' ? 'ताज़ा सूचनाएं' : 'Latest Notices',
      description:
        locale === 'hi'
          ? 'पंचायत आदेश, नोटिस और मुनादी पढ़ें।'
          : 'Official Panchayat orders, notices, and announcements.',
      href: ROUTES.CITIZEN.NOTICES,
    },
    {
      id: 'qs-gram-sabha',
      iconKey: 'gramSabha',
      title: locale === 'hi' ? 'ग्राम सभा बैठक' : 'Gram Sabha Meetings',
      description:
        locale === 'hi'
          ? 'आगामी बैठक, एजेंडा और पिछले निर्णय देखें।'
          : 'Upcoming meetings, agenda items, suggestions, and decisions.',
      href: ROUTES.CITIZEN.GRAM_SABHA,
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
      title: locale === 'hi' ? 'पंचायत सदस्य व संपर्क' : 'Panchayat Members',
      description:
        locale === 'hi'
          ? 'अपने वार्ड के प्रतिनिधि और पंचायत कार्यालय से संपर्क करें।'
          : 'Connect with your ward representative and Panchayat office.',
      href: ROUTES.CITIZEN.MEMBERS,
    },
    {
      id: 'qs-projects',
      iconKey: 'projects',
      title: tNav('projects'),
      description:
        locale === 'hi'
          ? 'गांव के निर्माण कार्यों, बजट व प्रगति की पारदर्शी जानकारी'
          : 'Transparent budget and progress of village development works',
      href: ROUTES.CITIZEN.PROJECTS,
    },
    {
      id: 'qs-local-services',
      iconKey: 'localServices',
      title: tNav('localServices'),
      description:
        locale === 'hi'
          ? 'इलेक्ट्रीशियन, प्लंबर, मेडिकल व स्थानीय सेवा प्रदाता खोजें'
          : 'Find verified local electricians, plumbers, and shops',
      href: ROUTES.CITIZEN.LOCAL_SERVICES,
    },
  ];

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
      <Stack gap={{ base: 6, md: 7 }}>
        {/* Section A: Redesigned Pastel Welcome Hero + Search Bar + Rural Village SVG */}
        <Box
          as="section"
          className="gpdp-hero-enter"
          position="relative"
          overflow="hidden"
          borderRadius="18px"
          borderWidth="1px"
          borderColor="#D7E1EB"
          p={{ base: '18px', sm: '22px', md: '28px', lg: '32px' }}
          boxShadow={JIVNARA_SHADOWS.cardAndKpi}
          style={{
            background: `radial-gradient(ellipse at 10% 20%, #C2E9FF 0%, transparent 55%),
              radial-gradient(ellipse at 90% 15%, #D8D2FF 0%, transparent 55%),
              radial-gradient(ellipse at 65% 100%, #FFE7D6 0%, transparent 45%),
              linear-gradient(105deg, #E0F3FF, #E8ECFF, #F2E9FF)`,
          }}
        >
          <Flex
            direction={{ base: 'column', lg: 'row' }}
            alignItems={{ base: 'stretch', lg: 'center' }}
            justifyContent="space-between"
            gap={{ base: '5', lg: '7' }}
          >
            <Stack gap={{ base: '3.5', md: '4' }} flex="1" minW="0">
              {/* Top Context & Logged-In Greeting Badges */}
              <Flex
                direction={{ base: 'column', sm: 'row' }}
                justifyContent="space-between"
                alignItems={{ base: 'flex-start', sm: 'center' }}
                gap="2"
                flexWrap="wrap"
              >
                <HStack gap="2" flexWrap="wrap">
                  <Text
                    fontSize="0.8125rem"
                    fontWeight="700"
                    color="#195FC1"
                    px="3"
                    py="1"
                    borderRadius="full"
                    borderWidth="1px"
                    borderColor="#D7E1EB"
                    style={TRANSLUCENT_SURFACES.headerControl}
                  >
                    {village.name[locale]} • {village.district[locale]}
                  </Text>

                  {isAuthenticated && user ? (
                    <Badge
                      bg="#FFFFFFB8"
                      color="#172B4D"
                      borderWidth="1px"
                      borderColor="#D7E1EB"
                      size="sm"
                      borderRadius="full"
                      px="3"
                      py="1"
                      style={TRANSLUCENT_SURFACES.headerControl}
                    >
                      {tCitizen('welcomeGreeting', { name: user.fullName })} •{' '}
                      {tCitizen('wardBadge', { ward: user.wardNumber ?? '01' })}
                    </Badge>
                  ) : null}
                </HStack>

                {!isAuthenticated ? (
                  <AppLinkButton href={ROUTES.AUTH.LOGIN} size="sm" variant="primary">
                    {tNav('signIn')}
                  </AppLinkButton>
                ) : null}
              </Flex>

              {/* Hero Display Typography */}
              <Stack gap="2">
                <Text
                  as="h1"
                  fontSize={{ base: '1.625rem', sm: '1.875rem', lg: '2.5rem' }}
                  fontWeight="700"
                  color="#172B4D"
                  lineHeight="1.3"
                >
                  {locale === 'hi' ? (
                    <>
                      <Box as="span" color="#195FC1">
                        {village.name.hi}
                      </Box>{' '}
                      में आपका स्वागत है
                    </>
                  ) : (
                    <>
                      Welcome to{' '}
                      <Box as="span" color="#195FC1">
                        {village.name.en}
                      </Box>
                    </>
                  )}
                </Text>

                <Text
                  fontSize={{ base: '1rem', md: '1.1875rem' }}
                  fontWeight="700"
                  color="#195FC1"
                  lineHeight="1.4"
                >
                  {tCitizen('heroTagline')}
                </Text>

                <Text
                  fontSize={{ base: '0.9375rem', md: '1rem' }}
                  color="#475569"
                  lineHeight="1.55"
                  maxW="620px"
                >
                  {tCitizen('heroDescription')}
                </Text>
              </Stack>

              {/* Refined Composite Search Bar (Search Icon + Input + Voice Mic + Search Action) */}
              <Flex
                bg="#FFFFFF"
                color="#191D20"
                borderRadius="14px"
                borderWidth="1px"
                borderColor="#D7E1EB"
                minH={{ base: '52px', md: '56px' }}
                px="2"
                py="1"
                alignItems="center"
                gap="1.5"
                boxShadow={JIVNARA_SHADOWS.searchAndButton}
              >
                <Box flex="1" minW="0">
                  <SearchBar
                    embedded
                    label={tCitizen('globalSearchLabel')}
                    value={searchInput}
                    onChange={setSearchInput}
                    placeholder={tCitizen('globalSearchPlaceholder')}
                    loading={searchQuery.isFetching}
                  />
                </Box>
                <VoiceInputButton
                  compact
                  locale={locale}
                  onTranscript={(transcript) => setSearchInput(transcript)}
                />
                <Box display={{ base: 'none', sm: 'inline-flex' }}>
                  <AppButton
                    variant="primary"
                    size="sm"
                    startIcon={<Search size={18} strokeWidth={ICON_STROKE_WIDTH} />}
                    onClick={() => setSearchInput((prev) => prev.trim())}
                  >
                    {tCommon('search')}
                  </AppButton>
                </Box>
              </Flex>

              {/* Primary Hero Quick Actions */}
              <HStack gap="2.5" flexWrap="wrap" pt="0.5">
                <AppLinkButton
                  href={ROUTES.CITIZEN.COMPLAINT_NEW}
                  variant="primary"
                  size="sm"
                  startIcon={<FilePenLine size={18} strokeWidth={ICON_STROKE_WIDTH} />}
                >
                  {tNav('registerComplaint')}
                </AppLinkButton>
                <AppLinkButton
                  href={ROUTES.CITIZEN.COMPLAINTS}
                  variant="outline"
                  size="sm"
                  startIcon={<ClipboardList size={18} strokeWidth={ICON_STROKE_WIDTH} />}
                >
                  {tNav('myComplaints')}
                </AppLinkButton>
              </HStack>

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

            <RuralVillageHeroIllustration />
          </Flex>
        </Box>

        {/* Section B: Sliding Red Important Announcement Ticker Bar */}
        <AnnouncementTickerBar
          notices={data.latestNotices}
          importantAnnouncement={data.importantAnnouncement}
          locale={locale}
        />

        {/* Section C: Quick Services — Circular 160deg Gradient Icons (Page 2 UI Guide) */}
        <Box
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
              icon={<Landmark size={ICON_SIZES.md} strokeWidth={ICON_STROKE_WIDTH} />}
            />
            <SimpleGrid
              columns={{ base: 2, sm: 4, lg: 4 }}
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
                  <Link href={item.href}>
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
                  <Link href={ROUTES.CITIZEN.NOTICES}>
                    <span>{tCommon('viewAll')}</span>
                    <ChevronRight size={16} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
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

        {/* Section F: Village Progress & Statistics (DashboardStatCard 140deg Tint Cards) */}
        <Stack gap="3">
          <SectionHeader
            title={tCitizen('villageStatsTitle')}
            icon={<Building2 size={ICON_SIZES.md} strokeWidth={ICON_STROKE_WIDTH} />}
            action={
              <Box
                asChild
                fontSize="sm"
                fontWeight="700"
                color="#075A95"
                textDecoration="none"
                _hover={{ textDecoration: 'underline', color: '#064979' }}
              >
                <Link href={ROUTES.CITIZEN.VILLAGE_PROFILE}>{tNav('villageProfile')} →</Link>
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
                    <Link href={srv.href}>
                      <span>{srv.cta}</span>
                      <ArrowRight size={14} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
                    </Link>
                  </Box>
                </Stack>
              </BaseCard>
            ))}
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
