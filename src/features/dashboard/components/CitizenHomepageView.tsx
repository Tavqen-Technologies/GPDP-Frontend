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
import Image from 'next/image';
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
        {/* Section A: Welcome, search, and illustrative Panchayat office photo */}
        <Box
          as="section"
          className="gpdp-hero-enter"
          position="relative"
          overflow="hidden"
          width={{
            base: 'calc(100% + 32px)',
            md: 'calc(100% + 48px)',
            lg: 'calc(100% + 64px)',
            xl: 'calc(100% + 96px)',
            '2xl': 'calc(100% + 128px)',
          }}
          mx={{ base: '-16px', md: '-24px', lg: '-32px', xl: '-48px', '2xl': '-64px' }}
          mt={{ base: '-4', md: '-6', lg: '-7' }}
          bg="#FFFFFF"
          minH={{ lg: '400px' }}
        >
          <Flex
            position="relative"
            direction={{ base: 'column', lg: 'row' }}
            alignItems={{ base: 'stretch', lg: 'center' }}
            justifyContent="space-between"
            gap={{ base: '5', lg: '7' }}
            minH={{ lg: '400px' }}
          >
            <Stack
              gap={{ base: '3.5', md: '3' }}
              width={{ base: 'full', lg: '45%' }}
              flex={{ base: '1 1 auto', lg: '0 0 45%' }}
              minW="0"
              p={{ base: '16px', md: '24px', lg: '24px', xl: '32px', '2xl': '48px' }}
              position="relative"
              zIndex={1}
            >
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
                    color="#7C451B"
                    px="3"
                    py="1"
                    borderRadius="full"
                    borderWidth="1px"
                    borderColor="#E5E7EB"
                    bg="#F8FAFC"
                  >
                    {village.name[locale]} • {village.district[locale]}
                  </Text>

                  {isAuthenticated && user ? (
                    <Badge
                      bg="#FFFFFF"
                      color="#1E3A5F"
                      borderWidth="1px"
                      borderColor="#E5E7EB"
                      size="sm"
                      borderRadius="full"
                      px="3"
                      py="1"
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
                  color="#1E3A5F"
                  lineHeight="1.3"
                >
                  {locale === 'hi' ? (
                    <>
                      <Box as="span" color="#9A5B25">
                        {village.name.hi}
                      </Box>{' '}
                      में आपका स्वागत है
                    </>
                  ) : (
                    <>
                      Welcome to{' '}
                      <Box as="span" color="#9A5B25">
                        {village.name.en}
                      </Box>
                    </>
                  )}
                </Text>

                <Text
                  fontSize={{ base: '1rem', md: '1.1875rem' }}
                  fontWeight="700"
                  color="#7C451B"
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
                color="#202020"
                borderRadius="8px"
                borderWidth="1px"
                borderColor="#E5E7EB"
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

            <Box
              position={{ base: 'relative', lg: 'absolute' }}
              insetInlineEnd={{ lg: 0 }}
              top={{ lg: 0 }}
              bottom={{ lg: 0 }}
              width={{ base: 'full', lg: '58%' }}
              height={{ base: '220px', sm: '260px', lg: 'auto' }}
              flexShrink={0}
              overflow="hidden"
              zIndex={0}
            >
              <Image
                src="/images/gram-panchayat/chennaram-office-illustrative.webp"
                alt={tCitizen('heroPhotoAlt')}
                fill
                preload
                sizes="(max-width: 1023px) 100vw, 58vw"
                style={{ objectFit: 'cover', objectPosition: 'center' }}
              />
              <Box
                position="absolute"
                inset="0"
                display={{ base: 'none', lg: 'block' }}
                style={{
                  backgroundImage:
                    'linear-gradient(to right, #FFFFFF 0%, rgba(255,255,255,0.95) 16%, rgba(255,255,255,0.55) 42%, rgba(255,255,255,0) 72%)',
                }}
              />
              <Box
                position="absolute"
                inset="0"
                display={{ base: 'block', lg: 'none' }}
                style={{
                  backgroundImage:
                    'linear-gradient(to bottom, #FFFFFF 0%, rgba(255,255,255,0.35) 22%, rgba(255,255,255,0) 58%)',
                }}
              />
              <Text
                position="absolute"
                insetInlineEnd="3"
                bottom="3"
                px="2.5"
                py="1"
                border="1px solid #E5E7EB"
                borderRadius="6px"
                bg="rgba(255,255,255,0.94)"
                color="#475569"
                fontSize="0.75rem"
                lineHeight="1.5"
              >
                {tCitizen('heroPhotoCaption')}
              </Text>
            </Box>
          </Flex>
        </Box>

        {/* Section B: Important announcement ticker */}
        <AnnouncementTickerBar
          notices={data.latestNotices}
          importantAnnouncement={data.importantAnnouncement}
          locale={locale}
        />

        {/* Section C: Quick citizen services */}
        <Box
          as="section"
          bg="#FFFFFF"
          borderRadius="12px"
          borderWidth="1px"
          borderColor="#E5E7EB"
          p={{ base: '14px', md: '20px' }}
          boxShadow={JIVNARA_SHADOWS.cardAndKpi}
        >
          <Stack gap="4">
            <SectionHeader
              title={tCitizen('quickServicesTitle')}
              icon={<Landmark size={ICON_SIZES.md} strokeWidth={ICON_STROKE_WIDTH} />}
            />
            <SimpleGrid columns={{ base: 2, sm: 4, lg: 4 }} gap={{ base: '4', md: '5' }}>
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
                  borderRadius="8px"
                  textDecoration="none"
                  transition="background-color 150ms ease, transform 150ms ease"
                  _hover={{
                    bg: '#F8FAFC',
                    transform: 'translateY(-2px)',
                  }}
                  _focusVisible={{
                    outline: '3px solid #1E3A5F',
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

        {/* Section D: Upcoming Gram Sabha & latest notices */}
        <SimpleGrid columns={{ base: 1, lg: 2 }} gap="5">
          {/* Next Gram Sabha details */}
          <Box
            position="relative"
            overflow="hidden"
            borderRadius="8px"
            borderWidth="1px"
            borderColor="#E5E7EB"
            bg="#FFFFFF"
            p={{ base: '16px', md: '24px' }}
            boxShadow={JIVNARA_SHADOWS.cardAndKpi}
            display="flex"
            flexDirection="column"
            justifyContent="space-between"
          >
            <Stack gap="3.5" position="relative" zIndex={1} maxW="full">
              <HStack gap="2.5">
                <KPIIcon iconKey="gramSabha" size={44} iconSize={22} />
                <Stack gap="0">
                  <Text
                    as="h2"
                    fontSize="1.25rem"
                    fontWeight="700"
                    color="#202020"
                    lineHeight="1.35"
                  >
                    {tCitizen('upcomingGramSabha')}
                  </Text>
                  <Text fontSize="0.75rem" fontWeight="700" color="#9A5B25">
                    {locale === 'hi' ? 'आगामी बैठक' : 'Upcoming Meeting'}
                  </Text>
                </Stack>
              </HStack>

              {data.upcomingMeeting ? (
                <Stack gap="2">
                  <Text fontSize="1rem" fontWeight="700" color="#202020">
                    {formatDate(data.upcomingMeeting.scheduledAt, { locale })} •{' '}
                    {formatTime(data.upcomingMeeting.scheduledAt, { locale })}
                  </Text>
                  <Text fontSize="0.875rem" color="#475569" lineHeight="1.6">
                    {data.upcomingMeeting.venue[locale]}
                  </Text>
                  <Box
                    bg="#F8FAFC"
                    borderRadius="8px"
                    borderWidth="1px"
                    borderColor="#E5E7EB"
                    p="3"
                  >
                    <Text fontSize="0.75rem" fontWeight="700" color="#1E3A5F" mb="1">
                      {locale === 'hi' ? 'चर्चा के मुख्य विषय' : 'Key Agenda Topics'}
                    </Text>
                    <Text fontSize="0.875rem" color="#475569" lineHeight="1.6">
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
                  <Text as="h2" fontSize="1.25rem" fontWeight="700" color="#202020">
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
                  color="#1E3A5F"
                  textDecoration="none"
                  _hover={{ textDecoration: 'underline', color: '#152D4B' }}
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
                          bg="#FFF7E8"
                          borderWidth="1px"
                          borderColor="#F2D1A5"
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
                color="#1E3A5F"
                textDecoration="none"
                _hover={{ textDecoration: 'underline', color: '#152D4B' }}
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
                    <Text as="h3" fontSize="1.125rem" fontWeight="700" color="#202020">
                      {srv.title}
                    </Text>
                    <Text fontSize="0.9375rem" color="#475569" lineHeight="1.6">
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
                    color="#1E3A5F"
                    textDecoration="none"
                    _hover={{ textDecoration: 'underline', color: '#152D4B' }}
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
