import { Box, Flex, Grid, HStack, Stack, Text } from '@chakra-ui/react';
import { useQuery } from '@tanstack/react-query';
import { LuArrowRight, LuRefreshCw } from 'react-icons/lu';
import { Link } from 'react-router-dom';
import { useLocale } from '@/i18n/I18nContext';
import { GradientIcon } from '@/components/common/GradientIcon';
import { GramSabhaBanner } from '@/components/common/GramSabhaBanner';
import { KPIIcon } from '@/components/common/KPIIcon';
import { ErrorState } from '@/components/feedback/error-state';
import { DashboardSkeleton } from '@/components/feedback/skeletons';
import { AppButton, AppLinkButton } from '@/components/ui/button';
import { APP_CONFIG } from '@/config/app.config';
import { QUERY_KEYS } from '@/lib/query-keys';
import { useMocksReady } from '@/mocks/MockProvider';
import { useAuthStore } from '@/store';
import { HEADER_GRADIENT_STYLE, ICON_STROKE_WIDTH, JIVNARA_SHADOWS, TRANSLUCENT_SURFACES } from '@/theme';
import type { AppLocale } from '@/types';
import { getPortalMetaBySlug } from '../role-metadata';
import { portalService } from '../services/portal.service';
import type { PortalRoleSlug } from '../types';
import { MateDashboardView, WorkforceDashboardSummarySection } from '@/features/workforce';
import {
  PortalAlertStrip,
  PortalBarChart,
  PortalDonutChart,
  PortalSectionCard,
  PortalStatCard,
  PortalStatusBadge,
} from './PortalPrimitives';

export function RoleDashboardView({ roleSlug }: { roleSlug: PortalRoleSlug }) {
  const locale = useLocale() as AppLocale;
  const mocksReady = useMocksReady();
  const user = useAuthStore((state) => state.user);
  const meta = getPortalMetaBySlug(roleSlug);

  const dashboardQuery = useQuery({
    queryKey: QUERY_KEYS.userScoped.portalDashboard(roleSlug),
    queryFn: () => portalService.getDashboard(roleSlug),
    enabled: mocksReady && roleSlug !== 'mate',
  });

  if (roleSlug === 'mate') {
    return <MateDashboardView />;
  }

  if (!mocksReady || (dashboardQuery.isLoading && !dashboardQuery.data)) {
    return <DashboardSkeleton />;
  }

  if (dashboardQuery.isError && !dashboardQuery.data) {
    return (
      <ErrorState
        title={locale === 'hi' ? 'डैशबोर्ड लोड नहीं हो सका' : 'Unable to load dashboard'}
        description={
          locale === 'hi'
            ? 'डेटा प्राप्त करने में समस्या आई। कृपया पुनः प्रयास करें।'
            : 'Could not load dashboard data. Please try again.'
        }
        retryLabel={locale === 'hi' ? 'पुनः प्रयास करें' : 'Retry'}
        onRetry={() => void dashboardQuery.refetch()}
      />
    );
  }

  if (!dashboardQuery.data) {
    return <DashboardSkeleton />;
  }

  const data = dashboardQuery.data;
  const quickServices = meta.navItems
    .filter((item) => !['dashboard', 'notifications', 'profile', 'settings'].includes(item.moduleSlug))
    .slice(0, 6);
  const gramSabhaNav = meta.navItems.find(
    (item) => item.moduleSlug === 'gram-sabha' || item.moduleSlug === 'meetings' || item.moduleSlug === 'reminders',
  );

  return (
    <Stack gap="6">
      {/* Jivnara 105deg Header Gradient Welcome Card */}
      <Box
        borderRadius="18px"
        borderWidth="1px"
        borderColor="#E7EDF3"
        p={{ base: '5', md: '6' }}
        boxShadow={JIVNARA_SHADOWS.cardAndKpi}
        style={HEADER_GRADIENT_STYLE}
      >
        <Flex
          direction={{ base: 'column', md: 'row' }}
          alignItems={{ base: 'flex-start', md: 'center' }}
          justifyContent="space-between"
          gap="4"
        >
          <Stack gap="1.5">
            <Box
              display="inline-flex"
              w="fit-content"
              px="3"
              py="1"
              borderRadius="full"
              borderWidth="1px"
              borderColor="#DCE5EE"
              fontSize="0.8125rem"
              fontWeight="700"
              color="#0F3D6E"
              style={TRANSLUCENT_SURFACES.headerControl}
            >
              {meta.portalName[locale]} • {APP_CONFIG.activeVillage.name[locale]} ({APP_CONFIG.activeVillage.district[locale]})
              {meta.defaultScopeWard ? ` • ${locale === 'hi' ? `वार्ड ${meta.defaultScopeWard}` : `Ward ${meta.defaultScopeWard}`}` : ''}
            </Box>
            <Text as="h1" fontSize={{ base: '1.625rem', md: '2rem' }} fontWeight="700" color="#111827" lineHeight="1.35">
              {locale === 'hi'
                ? `नमस्ते, ${user?.fullName ?? meta.title.hi}`
                : `Welcome, ${user?.fullName ?? meta.title.en}`}
            </Text>
            <Text fontSize="1rem" color="#111827" maxW="680px" lineHeight="1.55">
              {meta.responsibility[locale]}
            </Text>
          </Stack>

          <HStack gap="2.5" flexWrap="wrap">
            <AppButton
              size="sm"
              variant="outline"
              onClick={() => dashboardQuery.refetch()}
              loading={dashboardQuery.isFetching}
            >
              <LuRefreshCw size={15} strokeWidth={ICON_STROKE_WIDTH} />
              {locale === 'hi' ? 'रिफ्रेश करें' : 'Refresh'}
            </AppButton>
            {data.stats[0] ? (
              <AppLinkButton href={data.stats[0].href} size="sm" variant="primary">
                {locale === 'hi' ? 'प्राथमिक कार्य खोलें' : 'Open Primary Queue'}
                <LuArrowRight size={15} strokeWidth={ICON_STROKE_WIDTH} />
              </AppLinkButton>
            ) : null}
          </HStack>
        </Flex>
      </Box>

      {/* Alerts */}
      {data.alerts.length > 0 ? (
        <Stack gap="2.5">
          {data.alerts.map((alert, idx) => (
            <PortalAlertStrip key={idx} tone={idx === 0 ? 'info' : 'warning'}>
              {alert[locale]}
            </PortalAlertStrip>
          ))}
        </Stack>
      ) : null}

      {/* 4 KPI Summary Cards */}
      <Grid templateColumns={{ base: 'repeat(2, minmax(0, 1fr))', xl: 'repeat(4, minmax(0, 1fr))' }} gap="4">
        {data.stats.map((stat, idx) => {
          const matchedNav = meta.navItems.find((item) => item.href === stat.href || item.id === stat.id);
          return (
            <PortalStatCard
              key={stat.id}
              label={stat.label[locale]}
              value={stat.value}
              tone={stat.tone}
              href={stat.href}
              icon={<KPIIcon iconKey={matchedNav?.iconKey ?? (['panchayat', 'schemes', 'projects', 'complaints'][idx % 4] as 'panchayat')} size={48} iconSize={24} />}
            />
          );
        })}
      </Grid>

      {/* Quick Services Strip (Circular 160deg Gradient Icons per Page 1 & 4) */}
      <PortalSectionCard
        title={locale === 'hi' ? 'त्वरित सेवाएं' : 'Quick services'}
        subtitle={locale === 'hi' ? 'प्रमुख भूमिका मॉड्यूल एवं कार्यप्रवाह शॉर्टकट' : 'Primary module shortcuts for your role'}
      >
        <Grid templateColumns={{ base: 'repeat(3, 1fr)', md: 'repeat(6, 1fr)' }} gap={{ base: '3', md: '4' }}>
          {quickServices.map((nav) => (
            <Box
              key={nav.id}
              asChild
              display="flex"
              flexDirection="column"
              alignItems="center"
              p="2"
              borderRadius="12px"
              textDecoration="none"
              _hover={{ bg: '#EBF2F9' }}
            >
              <Link to={nav.href}>
                <GradientIcon
                  iconKey={nav.iconKey}
                  label={locale === 'hi' ? nav.labelHi : nav.labelEn}
                  size={56}
                  iconSize={26}
                />
              </Link>
            </Box>
          ))}
        </Grid>
      </PortalSectionCard>

      {/* Analytics Grid */}
      <Grid templateColumns={{ base: '1fr', lg: '7fr 5fr' }} gap="5">
        <PortalSectionCard
          title={locale === 'hi' ? 'मासिक कार्य एवं निष्पादन प्रगति' : 'Monthly Workload & Completion'}
          subtitle={locale === 'hi' ? 'पिछले 6 माह का तुलनात्मक विवरण' : 'Comparative activity across the last 6 months'}
        >
          <PortalBarChart
            points={data.monthlySeries}
            locale={locale}
            legendPrimary={locale === 'hi' ? 'कुल प्राप्त कार्य' : 'Total Logged'}
            legendSecondary={locale === 'hi' ? 'पूर्ण / सत्यापित' : 'Completed / Verified'}
          />
        </PortalSectionCard>

        <PortalSectionCard
          title={locale === 'hi' ? 'स्थिति विभाजन' : 'Status Breakdown'}
          subtitle={locale === 'hi' ? 'सक्रिय रिकॉर्ड अवस्था सारांश' : 'Active record status distribution'}
        >
          <PortalDonutChart
            slices={data.statusBreakdown}
            locale={locale}
            centerLabel={locale === 'hi' ? 'कुल रिकॉर्ड' : 'Total Items'}
          />
        </PortalSectionCard>
      </Grid>

      {/* Priority Queue & Deep Navy Gram Sabha / Panchayat Briefing Banner */}
      <Grid templateColumns={{ base: '1fr', lg: '7fr 5fr' }} gap="5">
        <PortalSectionCard
          title={locale === 'hi' ? 'प्राथमिकता कार्य कतार' : 'Priority Action Queue'}
          subtitle={locale === 'hi' ? 'तत्काल समीक्षा हेतु शीर्ष मद' : 'Top records requiring review or update'}
        >
          <Stack gap="3">
            {data.priorityItems.map((item) => (
              <Flex
                key={item.id}
                p="3.5"
                borderWidth="1px"
                borderColor="#E7EDF3"
                borderRadius="12px"
                bg="#EBF2F9"
                alignItems={{ base: 'flex-start', sm: 'center' }}
                justifyContent="space-between"
                gap="3"
                direction={{ base: 'column', sm: 'row' }}
              >
                <Stack gap="1" minW="0">
                  <HStack gap="2" flexWrap="wrap">
                    <Text fontSize="0.75rem" fontWeight="700" color="#0F3D6E">
                      {item.code}
                    </Text>
                    <PortalStatusBadge tone={item.statusTone} label={item.statusLabel[locale]} />
                  </HStack>
                  <Text fontSize="0.9375rem" fontWeight="700" color="#111827">
                    {item.title[locale]}
                  </Text>
                  <Text fontSize="0.8125rem" color="#64748B">
                    {item.subtitle[locale]}
                  </Text>
                </Stack>
                <Link
                  to={`${meta.rootRoute}/${item.moduleSlug}/${item.id}`}
                  style={{
                    color: '#0F3D6E',
                    fontSize: '0.875rem',
                    fontWeight: 700,
                    whiteSpace: 'nowrap',
                    textDecoration: 'none',
                  }}
                >
                  {locale === 'hi' ? 'खोलें →' : 'Open →'}
                </Link>
              </Flex>
            ))}
          </Stack>
        </PortalSectionCard>

        <Stack gap="5">
          <GramSabhaBanner
            eyebrow={locale === 'hi' ? 'पंचायत मुख्य सूचना' : 'Gram Sabha & Briefing'}
            title={
              gramSabhaNav
                ? locale === 'hi'
                  ? gramSabhaNav.labelHi
                  : gramSabhaNav.labelEn
                : locale === 'hi'
                  ? 'ग्राम सभा बैठक'
                  : 'Gram Sabha'
            }
            subtitle={meta.subtitle[locale]}
            dateTimeText={locale === 'hi' ? '20 अप्रैल 2026 • प्रातः 11:00 बजे' : '20 April 2026 • 11:00 AM'}
            locationText={
              locale === 'hi'
                ? `${APP_CONFIG.activeVillage.name.hi}, ${APP_CONFIG.activeVillage.district.hi}`
                : `Panchayat Bhavan • ${APP_CONFIG.activeVillage.name.en}`
            }
            ctaLabel={locale === 'hi' ? 'विवरण देखें' : 'View details'}
            ctaHref={gramSabhaNav?.href ?? (data.stats[0]?.href ?? meta.dashboardRoute)}
          />
        </Stack>
      </Grid>

      {/* GRS / Sachiv Cross-Role Workforce, Attendance & Daily Work Reports Overview */}
      {roleSlug === 'grs' || roleSlug === 'sachiv' ? (
        <WorkforceDashboardSummarySection portal={roleSlug} />
      ) : null}

      {/* Cross-Role Activity Stream */}
      <PortalSectionCard
        title={locale === 'hi' ? 'क्रॉस-रोल गतिविधि लॉग' : 'Cross-Role Activity Stream'}
        subtitle={locale === 'hi' ? 'पंचायत स्तर की नवीनतम कार्रवाइयां' : 'Latest connected Panchayat updates'}
      >
        <Grid templateColumns={{ base: '1fr', md: 'repeat(2, 1fr)' }} gap="3">
          {data.recentActivity.map((act) => (
            <Box
              key={act.id}
              p="3.5"
              borderLeftWidth="3px"
              borderLeftColor="#0F3D6E"
              bg="#EBF2F9"
              borderRadius="12px"
              borderWidth="1px"
              borderColor="#E7EDF3"
            >
              <HStack justifyContent="space-between" mb="1" gap="2" flexWrap="wrap">
                <Text fontSize="0.875rem" fontWeight="700" color="#111827">
                  {act.title[locale]}
                </Text>
                <PortalStatusBadge tone={act.tone} label={act.roleSlug} />
              </HStack>
              <Text fontSize="0.8125rem" color="#111827">
                {act.description[locale]}
              </Text>
              <Text fontSize="0.75rem" color="#64748B" mt="1">
                {act.actorName} • {new Date(act.timestamp).toLocaleDateString(locale === 'hi' ? 'hi-IN' : 'en-IN')}
              </Text>
            </Box>
          ))}
        </Grid>
      </PortalSectionCard>
    </Stack>
  );
}
