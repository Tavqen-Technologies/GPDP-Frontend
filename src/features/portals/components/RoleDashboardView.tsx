'use client';

import { Box, Flex, Grid, HStack, Stack, Text } from '@chakra-ui/react';
import { useQuery } from '@tanstack/react-query';
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Layers,
  RefreshCw,
} from 'lucide-react';
import Link from 'next/link';
import { useLocale } from 'next-intl';
import { DashboardSkeleton } from '@/components/feedback/skeletons';
import { AppButton, AppLinkButton } from '@/components/ui/button';
import { APP_CONFIG } from '@/config/app.config';
import { QUERY_KEYS } from '@/lib/query-keys';
import { useMocksReady } from '@/mocks/MockProvider';
import { useAuthStore } from '@/store';
import { ICON_STROKE_WIDTH } from '@/theme';
import type { AppLocale } from '@/types';
import { getPortalMetaBySlug } from '../role-metadata';
import { portalService } from '../services/portal.service';
import type { PortalRoleSlug } from '../types';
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
    enabled: mocksReady,
  });

  if (dashboardQuery.isLoading || !dashboardQuery.data) {
    return <DashboardSkeleton />;
  }

  const data = dashboardQuery.data;
  const iconList = [ClipboardList, Layers, CheckCircle2, Activity] as const;

  return (
    <Stack gap="6">
      {/* Pastel Hero Welcome Card */}
      <Box
        borderRadius="16px"
        borderWidth="1px"
        borderColor="#DCE6F8"
        p={{ base: '5', md: '6' }}
        style={{
          background:
            'radial-gradient(ellipse at 12% 18%, #CDEFFF 0%, transparent 55%), radial-gradient(ellipse at 92% 15%, #EDE0FF 0%, transparent 55%), linear-gradient(120deg, #E2F2FF, #ECF0FF, #F4ECFF)',
        }}
      >
        <Flex
          direction={{ base: 'column', md: 'row' }}
          alignItems={{ base: 'flex-start', md: 'center' }}
          justifyContent="space-between"
          gap="4"
        >
          <Stack gap="1.5">
            <Text fontSize="0.8125rem" fontWeight="700" color="#2855AB">
              {meta.portalName[locale]} • {APP_CONFIG.activeVillage.name[locale]} ({APP_CONFIG.activeVillage.district[locale]})
              {meta.defaultScopeWard ? ` • ${locale === 'hi' ? `वार्ड ${meta.defaultScopeWard}` : `Ward ${meta.defaultScopeWard}`}` : ''}
            </Text>
            <Text as="h1" fontSize={{ base: '1.35rem', md: '1.75rem' }} fontWeight="700" color="#27364D" lineHeight="1.3">
              {locale === 'hi'
                ? `नमस्ते, ${user?.fullName ?? meta.title.hi}`
                : `Welcome, ${user?.fullName ?? meta.title.en}`}
            </Text>
            <Text fontSize="0.9375rem" color="#334155" maxW="680px" lineHeight="1.55">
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
              <RefreshCw size={15} strokeWidth={ICON_STROKE_WIDTH} />
              {locale === 'hi' ? 'रिफ्रेश करें' : 'Refresh'}
            </AppButton>
            {data.stats[0] ? (
              <AppLinkButton href={data.stats[0].href} size="sm" variant="primary">
                {locale === 'hi' ? 'प्राथमिक कार्य खोलें' : 'Open Primary Queue'}
                <ArrowRight size={15} strokeWidth={ICON_STROKE_WIDTH} />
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
      <Grid templateColumns={{ base: '1fr', sm: 'repeat(2, 1fr)', xl: 'repeat(4, 1fr)' }} gap="4">
        {data.stats.map((stat, idx) => {
          const IconComp = iconList[idx % iconList.length] ?? ClipboardList;
          return (
            <PortalStatCard
              key={stat.id}
              label={stat.label[locale]}
              value={stat.value}
              tone={stat.tone}
              href={stat.href}
              icon={<IconComp size={20} strokeWidth={ICON_STROKE_WIDTH} />}
            />
          );
        })}
      </Grid>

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

      {/* Priority Queue & Activity Feed */}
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
                borderColor="#E4EAF5"
                borderRadius="12px"
                bg="#F8FAFF"
                alignItems={{ base: 'flex-start', sm: 'center' }}
                justifyContent="space-between"
                gap="3"
                direction={{ base: 'column', sm: 'row' }}
              >
                <Stack gap="1" minW="0">
                  <HStack gap="2" flexWrap="wrap">
                    <Text fontSize="0.75rem" fontWeight="700" color="#2855AB">
                      {item.code}
                    </Text>
                    <PortalStatusBadge tone={item.statusTone} label={item.statusLabel[locale]} />
                  </HStack>
                  <Text fontSize="0.9375rem" fontWeight="600" color="#27364D">
                    {item.title[locale]}
                  </Text>
                  <Text fontSize="0.8125rem" color="#58677D">
                    {item.subtitle[locale]}
                  </Text>
                </Stack>
                <Link
                  href={`${meta.rootRoute}/${item.moduleSlug}/${item.id}`}
                  style={{
                    color: '#2855AB',
                    fontSize: '0.8125rem',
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

        <PortalSectionCard
          title={locale === 'hi' ? 'क्रॉस-रोल गतिविधि लॉग' : 'Cross-Role Activity Stream'}
          subtitle={locale === 'hi' ? 'पंचायत स्तर की नवीनतम कार्रवाइयां' : 'Latest connected Panchayat updates'}
        >
          <Stack gap="3">
            {data.recentActivity.map((act) => (
              <Box
                key={act.id}
                p="3"
                borderLeftWidth="3px"
                borderLeftColor="#5288E8"
                bg="#F8FAFF"
                borderRadius="8px"
              >
                <HStack justifyContent="space-between" mb="1" gap="2" flexWrap="wrap">
                  <Text fontSize="0.875rem" fontWeight="600" color="#27364D">
                    {act.title[locale]}
                  </Text>
                  <PortalStatusBadge tone={act.tone} label={act.roleSlug} />
                </HStack>
                <Text fontSize="0.8125rem" color="#475569">
                  {act.description[locale]}
                </Text>
                <Text fontSize="0.72rem" color="#64748B" mt="1">
                  {act.actorName} • {new Date(act.timestamp).toLocaleDateString(locale === 'hi' ? 'hi-IN' : 'en-IN')}
                </Text>
              </Box>
            ))}
          </Stack>
        </PortalSectionCard>
      </Grid>
    </Stack>
  );
}
