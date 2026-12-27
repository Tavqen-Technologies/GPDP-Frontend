import { Box, Flex, Grid, HStack, Stack, Text } from '@chakra-ui/react';
import { useQuery } from '@tanstack/react-query';
import { LuCircleAlert, LuArrowRight, LuClipboardCheck, LuHardHat, LuRefreshCw, LuUsers } from 'react-icons/lu';
import { Link } from 'react-router-dom';
import { useLocale } from '@/i18n/I18nContext';
import { useState } from 'react';
import { BaseCard } from '@/components/cards/base-card';
import { GradientIcon } from '@/components/common/GradientIcon';
import { GramSabhaBanner } from '@/components/common/GramSabhaBanner';
import { ErrorState } from '@/components/feedback/error-state';
import { CardSkeleton } from '@/components/feedback/skeletons';
import { SelectField } from '@/components/forms/select-field';
import { AppButton, AppLinkButton } from '@/components/ui/button';
import { ROUTES } from '@/config/routes.config';
import { QUERY_KEYS } from '@/lib/query-keys';
import { useMocksReady } from '@/mocks/MockProvider';
import { HEADER_GRADIENT_STYLE, ICON_STROKE_WIDTH, JIVNARA_SHADOWS, TRANSLUCENT_SURFACES } from '@/theme';
import type { AppLocale } from '@/types';
import { sarpanchService } from '../services/sarpanch.service';
import { WorkforceDashboardSummarySection } from '@/features/workforce';
import {
  SarpanchComplaintsBarChart,
  SarpanchBudgetDonutChart,
  SarpanchProgressBar,
} from './SarpanchCharts';
import {
  SarpanchStatCard,
  SarpanchStatusBadge,
  SarpanchVillageIllustration,
} from './SarpanchPrimitives';

const WARD_OPTIONS_HI = [
  { value: 'ALL', label: 'सभी वार्ड' },
  { value: '01', label: 'वार्ड 01' },
  { value: '02', label: 'वार्ड 02' },
  { value: '03', label: 'वार्ड 03' },
  { value: '04', label: 'वार्ड 04' },
  { value: '05', label: 'वार्ड 05' },
  { value: '06', label: 'वार्ड 06' },
  { value: '07', label: 'वार्ड 07' },
  { value: '08', label: 'वार्ड 08' },
];

const WARD_OPTIONS_EN = [
  { value: 'ALL', label: 'All Wards' },
  { value: '01', label: 'Ward 01' },
  { value: '02', label: 'Ward 02' },
  { value: '03', label: 'Ward 03' },
  { value: '04', label: 'Ward 04' },
  { value: '05', label: 'Ward 05' },
  { value: '06', label: 'Ward 06' },
  { value: '07', label: 'Ward 07' },
  { value: '08', label: 'Ward 08' },
];

const PERIOD_OPTIONS_HI = [
  { value: 'dec-2026', label: 'दिसंबर 2026' },
  { value: 'nov-2026', label: 'नवंबर 2026' },
  { value: 'fy-2026-27', label: 'वित्तीय वर्ष 2026-27' },
];

const PERIOD_OPTIONS_EN = [
  { value: 'dec-2026', label: 'December 2026' },
  { value: 'nov-2026', label: 'November 2026' },
  { value: 'fy-2026-27', label: 'FY 2026-27' },
];

export function SarpanchDashboardView() {
  const locale = useLocale() as AppLocale;
  const mocksReady = useMocksReady();
  const [ward, setWard] = useState('ALL');
  const [period, setPeriod] = useState('dec-2026');

  const query = useQuery({
    queryKey: QUERY_KEYS.userScoped.sarpanchDashboard(ward, period),
    queryFn: () => sarpanchService.getDashboard(ward, period),
    enabled: mocksReady,
  });

  const data = query.data;
  const todayLabel = new Intl.DateTimeFormat(locale === 'hi' ? 'hi-IN' : 'en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date());

  return (
    <Stack gap={{ base: '5', md: '6' }}>
      {/* Breadcrumb & Header */}
      <Flex justifyContent="space-between" alignItems="flex-end" gap="4" flexWrap="wrap">
        <Stack gap="1">
          <Text fontSize="0.8125rem" fontWeight="600" color="#0F3D6E">
            GPDP / {locale === 'hi' ? 'डैशबोर्ड' : 'Dashboard'}
          </Text>
          <Text
            as="h1"
            fontSize={{ base: '1.375rem', md: '1.75rem' }}
            fontWeight="700"
            color="#111827"
            lineHeight="1.35"
          >
            {locale === 'hi' ? 'गाँव का अवलोकन' : 'Village Overview'}
          </Text>
          <Text fontSize="0.9375rem" color="#111827">
            {locale === 'hi'
              ? 'वार्ड, अनुमोदन, शिकायतें, विकास कार्य और बजट का सारांश।'
              : 'Summary of wards, pending approvals, complaints, works, and budget.'}
          </Text>
        </Stack>

        <HStack gap="2.5" flexWrap="wrap" alignItems="flex-end">
          <Box w={{ base: '140px', sm: '160px' }}>
            <SelectField
              label={locale === 'hi' ? 'वार्ड' : 'Ward'}
              value={ward}
              onChange={setWard}
              options={locale === 'hi' ? WARD_OPTIONS_HI : WARD_OPTIONS_EN}
              size="sm"
            />
          </Box>
          <Box w={{ base: '155px', sm: '180px' }}>
            <SelectField
              label={locale === 'hi' ? 'अवधि' : 'Period'}
              value={period}
              onChange={setPeriod}
              options={locale === 'hi' ? PERIOD_OPTIONS_HI : PERIOD_OPTIONS_EN}
              size="sm"
            />
          </Box>
          <AppButton
            variant="outline"
            size="sm"
            loading={query.isFetching}
            onClick={() => query.refetch()}
            startIcon={<LuRefreshCw size={15} strokeWidth={ICON_STROKE_WIDTH} />}
          >
            {locale === 'hi' ? 'ताज़ा करें' : 'Refresh'}
          </AppButton>
        </HStack>
      </Flex>

      {/* Welcome Hero Banner with 105deg Jivnara Header Gradient */}
      <Box
        borderRadius="18px"
        borderWidth="1px"
        borderColor="#E7EDF3"
        px={{ base: '5', md: '7' }}
        py={{ base: '5', md: '6' }}
        boxShadow={JIVNARA_SHADOWS.cardAndKpi}
        style={HEADER_GRADIENT_STYLE}
      >
        <Flex alignItems="center" justifyContent="space-between" gap="5">
          <Stack gap="2.5" maxW="640px">
            <HStack gap="2" flexWrap="wrap">
              <Box
                display="inline-flex"
                px="3"
                py="1"
                borderRadius="full"
                borderWidth="1px"
                borderColor="#DCE5EE"
                fontSize="0.75rem"
                fontWeight="700"
                color="#0F3D6E"
                style={TRANSLUCENT_SURFACES.headerControl}
              >
                {locale === 'hi'
                  ? 'सरपंच पोर्टल • ग्राम पंचायत उमरवाड़ा'
                  : 'Sarpanch Portal • Umarwada GP'}
              </Box>
              <Box
                display="inline-flex"
                px="3"
                py="1"
                borderRadius="full"
                bg="#EBF2F9"
                borderWidth="1px"
                borderColor="#DCE5EE"
                fontSize="0.75rem"
                fontWeight="700"
                color="#0F3D6E"
              >
                {todayLabel}
              </Box>
            </HStack>
            <Text
              fontSize={{ base: '1.625rem', md: '2rem' }}
              fontWeight="700"
              color="#111827"
              lineHeight="1.35"
            >
              {locale === 'hi' ? 'नमस्ते, सरपंच जी!' : 'Namaste, Sarpanch Ji!'}
            </Text>
            <Text fontSize="1rem" color="#111827" lineHeight="1.55">
              {locale === 'hi'
                ? 'आज की ग्राम पंचायत स्थिति, लंबित प्रस्ताव, शिकायतें और बजट प्रगति एक नज़र में देखें।'
                : 'Review today’s Panchayat status, pending proposals, citizen complaints, and budget progress at a glance.'}
            </Text>
            <HStack gap="2.5" flexWrap="wrap" pt="1">
              <AppLinkButton href={ROUTES.SARPANCH.APPROVALS} variant="primary" size="sm">
                {locale === 'hi' ? 'लंबित अनुमोदन देखें' : 'Review Approvals'}
              </AppLinkButton>
              <AppLinkButton href={ROUTES.SARPANCH.WARDS} variant="secondary" size="sm">
                {locale === 'hi' ? 'वार्ड समीक्षा' : 'Ward Review'}
              </AppLinkButton>
            </HStack>
          </Stack>
          <SarpanchVillageIllustration />
        </Flex>
      </Box>

      {!mocksReady || query.isLoading ? <CardSkeleton count={4} /> : null}

      {query.isError ? (
        <ErrorState
          title={locale === 'hi' ? 'डैशबोर्ड लोड नहीं हो सका' : 'Unable to load dashboard'}
          description={
            locale === 'hi' ? 'कृपया पुनः प्रयास करें।' : 'Please try refreshing the village overview.'
          }
          onRetry={() => query.refetch()}
        />
      ) : null}

      {data ? (
        <>
          {/* 4 KPI Summary Cards (140deg Tinted Cards per UI Guide) */}
          <Grid
            templateColumns={{ base: 'repeat(2, minmax(0, 1fr))', lg: 'repeat(4, minmax(0, 1fr))' }}
            gap={{ base: '3.5', md: '5' }}
          >
            <SarpanchStatCard
              label={locale === 'hi' ? 'कुल जनसंख्या' : 'Total Population'}
              value={data.stats.totalPopulation.toLocaleString(locale === 'hi' ? 'en-IN' : 'en-US')}
              icon={<LuUsers size={24} strokeWidth={ICON_STROKE_WIDTH} />}
              tone="blue"
              href={ward === 'ALL' ? ROUTES.SARPANCH.WARDS : ROUTES.SARPANCH.WARD_DETAIL(ward)}
            />
            <SarpanchStatCard
              label={locale === 'hi' ? 'खुली शिकायतें' : 'Open Complaints'}
              value={data.stats.openComplaints}
              icon={<LuCircleAlert size={24} strokeWidth={ICON_STROKE_WIDTH} />}
              tone="red"
              href={ROUTES.SARPANCH.COMPLAINTS}
            />
            <SarpanchStatCard
              label={locale === 'hi' ? 'लंबित अनुमोदन' : 'Pending Approvals'}
              value={data.stats.pendingApprovals}
              icon={<LuClipboardCheck size={24} strokeWidth={ICON_STROKE_WIDTH} />}
              tone="amber"
              href={ROUTES.SARPANCH.APPROVALS}
            />
            <SarpanchStatCard
              label={locale === 'hi' ? 'चालू कार्य' : 'Active Works'}
              value={data.stats.activeWorks}
              icon={<LuHardHat size={24} strokeWidth={ICON_STROKE_WIDTH} />}
              tone="green"
              href={ROUTES.SARPANCH.PROJECTS}
            />
          </Grid>

          {/* Quick Services Strip (Circular 160deg Gradient Icons per Page 1 & 4) */}
          <BaseCard bg="#FFFFFF" borderColor="#E7EDF3">
            <Stack gap="4">
              <Text fontSize="1.125rem" fontWeight="700" color="#111827">
                {locale === 'hi' ? 'त्वरित सेवाएं' : 'Quick services'}
              </Text>
              <Grid
                templateColumns={{ base: 'repeat(3, 1fr)', md: 'repeat(6, 1fr)' }}
                gap={{ base: '3', md: '4' }}
              >
                {[
                  { href: ROUTES.SARPANCH.NOTICES, key: 'notices' as const, hi: 'सूचनाएं', en: 'Notices' },
                  { href: ROUTES.SARPANCH.APPROVALS, key: 'approvals' as const, hi: 'अनुमोदन', en: 'Approvals' },
                  { href: ROUTES.SARPANCH.COMPLAINTS, key: 'complaints' as const, hi: 'शिकायतें', en: 'Complaints' },
                  { href: ROUTES.SARPANCH.PROJECTS, key: 'projects' as const, hi: 'विकास कार्य', en: 'Projects' },
                  { href: ROUTES.SARPANCH.REPORTS, key: 'documents' as const, hi: 'रिपोर्ट', en: 'Reports' },
                  { href: ROUTES.SARPANCH.WARDS, key: 'waterSupply' as const, hi: 'वार्ड समीक्षा', en: 'Wards' },
                ].map((svc) => (
                  <Box
                    key={svc.href}
                    asChild
                    display="flex"
                    flexDirection="column"
                    alignItems="center"
                    p="2"
                    borderRadius="12px"
                    textDecoration="none"
                    _hover={{ bg: '#EBF2F9' }}
                  >
                    <Link to={svc.href}>
                      <GradientIcon
                        iconKey={svc.key}
                        label={locale === 'hi' ? svc.hi : svc.en}
                        size={56}
                        iconSize={26}
                      />
                    </Link>
                  </Box>
                ))}
              </Grid>
            </Stack>
          </BaseCard>

          {/* Analytical Row: Monthly Bar Chart + Budget Donut Chart */}
          <Grid templateColumns={{ base: '1fr', lg: '3fr 2fr' }} gap="5">
            <BaseCard bg="#FFFFFF" borderColor="#E7EDF3" borderRadius="18px">
              <Stack gap="3">
                <Flex justifyContent="space-between" alignItems="center" gap="2" flexWrap="wrap">
                  <Stack gap="0.5">
                    <Text fontSize="1.0625rem" fontWeight="700" color="#111827">
                      {locale === 'hi' ? 'मासिक खुली शिकायतें' : 'Monthly Open Complaints'}
                    </Text>
                    <Text fontSize="0.8125rem" color="#64748B">
                      {locale === 'hi' ? 'जुलाई से दिसंबर 2026' : 'July to December 2026'}
                    </Text>
                  </Stack>
                  <SarpanchStatusBadge
                    tone="pending"
                    label={
                      locale === 'hi'
                        ? `समय सीमा पार: ${data.stats.overdueComplaints}`
                        : `Overdue: ${data.stats.overdueComplaints}`
                    }
                  />
                </Flex>

                <SarpanchComplaintsBarChart points={data.monthlyComplaints} locale={locale} />
              </Stack>
            </BaseCard>

            <BaseCard bg="#FFFFFF" borderColor="#E7EDF3" borderRadius="18px">
              <Stack gap="3" h="full" justifyContent="space-between">
                <Flex justifyContent="space-between" alignItems="center" gap="2">
                  <Stack gap="0.5">
                    <Text fontSize="1.0625rem" fontWeight="700" color="#111827">
                      {locale === 'hi' ? 'बजट और खर्च' : 'Budget & Expenditure'}
                    </Text>
                    <Text fontSize="0.8125rem" color="#64748B">
                      {locale === 'hi'
                        ? `स्वीकृत ₹${data.stats.totalBudgetLakhs} लाख`
                        : `Sanctioned ₹${data.stats.totalBudgetLakhs}L`}
                    </Text>
                  </Stack>
                  <AppLinkButton href={ROUTES.SARPANCH.BUDGET} variant="ghost" size="sm">
                    {locale === 'hi' ? 'बजट खोलें' : 'View Budget'}
                  </AppLinkButton>
                </Flex>

                <SarpanchBudgetDonutChart
                  percent={data.stats.utilizationPercent}
                  spentLabel={
                    locale === 'hi'
                      ? `खर्च ₹${data.stats.spentBudgetLakhs} लाख`
                      : `Spent ₹${data.stats.spentBudgetLakhs}L`
                  }
                  remainingLabel={
                    locale === 'hi'
                      ? `शेष ₹${data.stats.remainingBudgetLakhs} लाख`
                      : `Remaining ₹${data.stats.remainingBudgetLakhs}L`
                  }
                />
              </Stack>
            </BaseCard>
          </Grid>

          {/* Action Queues: Pending Proposals + Immediate Attention Complaints */}
          <Grid templateColumns={{ base: '1fr', lg: '1fr 1fr' }} gap="5">
            <BaseCard bg="#FFFFFF" borderColor="#E7EDF3" borderRadius="18px">
              <Stack gap="3.5">
                <Flex justifyContent="space-between" alignItems="center">
                  <Text fontSize="1.0625rem" fontWeight="700" color="#111827">
                    {locale === 'hi' ? 'लंबित प्रस्ताव' : 'Pending Proposals'}
                  </Text>
                  <AppLinkButton
                    href={ROUTES.SARPANCH.APPROVALS}
                    variant="ghost"
                    size="sm"
                    endIcon={<LuArrowRight size={14} strokeWidth={ICON_STROKE_WIDTH} />}
                  >
                    {locale === 'hi' ? 'सभी देखें' : 'View All'}
                  </AppLinkButton>
                </Flex>

                <Stack gap="2.5">
                  {data.pendingProposals.map((proposal) => (
                    <Flex
                      key={proposal.id}
                      p="3.5"
                      borderRadius="14px"
                      bg="#EBF2F9"
                      borderWidth="1px"
                      borderColor="#E7EDF3"
                      justifyContent="space-between"
                      alignItems="center"
                      gap="3"
                      flexWrap="wrap"
                    >
                      <Stack gap="1" minW="0" flex="1">
                        <HStack gap="2" flexWrap="wrap">
                          <Text fontSize="0.75rem" fontWeight="700" color="#0F3D6E">
                            {proposal.code}
                          </Text>
                          <SarpanchStatusBadge
                            tone="pending"
                            label={locale === 'hi' ? 'लंबित' : 'Pending'}
                          />
                        </HStack>
                        <Text fontSize="0.9375rem" fontWeight="600" color="#111827">
                          {proposal.title[locale]}
                        </Text>
                        <Text fontSize="0.8125rem" color="#64748B">
                          {locale === 'hi'
                            ? `वार्ड ${proposal.wardNumber}`
                            : `Ward ${proposal.wardNumber}`}{' '}
                          • {proposal.amountFormatted}
                        </Text>
                      </Stack>
                      <AppLinkButton
                        href={ROUTES.SARPANCH.APPROVAL_DETAIL(proposal.id)}
                        variant="outline"
                        size="sm"
                      >
                        {locale === 'hi' ? 'प्रस्ताव देखें' : 'Review'}
                      </AppLinkButton>
                    </Flex>
                  ))}
                </Stack>
              </Stack>
            </BaseCard>

            <BaseCard bg="#FFFFFF" borderColor="#E7EDF3" borderRadius="18px">
              <Stack gap="3.5">
                <Flex justifyContent="space-between" alignItems="center">
                  <Text fontSize="1.0625rem" fontWeight="700" color="#111827">
                    {locale === 'hi' ? 'तुरंत ध्यान दें' : 'Immediate Attention'}
                  </Text>
                  <AppLinkButton
                    href={ROUTES.SARPANCH.COMPLAINTS}
                    variant="ghost"
                    size="sm"
                    endIcon={<LuArrowRight size={14} strokeWidth={ICON_STROKE_WIDTH} />}
                  >
                    {locale === 'hi' ? 'सभी देखें' : 'View All'}
                  </AppLinkButton>
                </Flex>

                <Stack gap="2.5">
                  {data.attentionComplaints.map((complaint) => (
                    <Flex
                      key={complaint.id}
                      p="3.5"
                      borderRadius="14px"
                      bg="#FFEDD5"
                      borderWidth="1px"
                      borderColor="#FED7AA"
                      justifyContent="space-between"
                      alignItems="center"
                      gap="3"
                      flexWrap="wrap"
                    >
                      <Stack gap="1" minW="0" flex="1">
                        <HStack gap="2" flexWrap="wrap">
                          <Text fontSize="0.75rem" fontWeight="700" color="#C2410C">
                            {complaint.ticketNumber}
                          </Text>
                          <SarpanchStatusBadge
                            tone={complaint.state === 'OVERDUE' ? 'rejected' : 'returned'}
                            label={
                              complaint.state === 'OVERDUE'
                                ? locale === 'hi'
                                  ? 'समय सीमा पार'
                                  : 'Overdue'
                                : locale === 'hi'
                                  ? 'कार्रवाई बाकी'
                                  : 'Action Needed'
                            }
                          />
                        </HStack>
                        <Text fontSize="0.9375rem" fontWeight="600" color="#111827">
                          {complaint.title[locale]}
                        </Text>
                        <Text fontSize="0.8125rem" color="#64748B">
                          {locale === 'hi'
                            ? `वार्ड ${complaint.wardNumber}`
                            : `Ward ${complaint.wardNumber}`}{' '}
                          •{' '}
                          {locale === 'hi'
                            ? `${complaint.daysOpen} दिन खुले`
                            : `${complaint.daysOpen} days open`}
                        </Text>
                      </Stack>
                      <AppLinkButton
                        href={ROUTES.SARPANCH.COMPLAINT_DETAIL(complaint.id)}
                        variant="outline"
                        size="sm"
                      >
                        {locale === 'hi' ? 'विवरण देखें' : 'Details'}
                      </AppLinkButton>
                    </Flex>
                  ))}
                </Stack>
              </Stack>
            </BaseCard>
          </Grid>

          {/* Bottom Row: Development Progress & Upcoming Gram Sabha */}
          <Grid templateColumns={{ base: '1fr', lg: '3fr 2fr' }} gap="5">
            <BaseCard bg="#FFFFFF" borderColor="#E7EDF3" borderRadius="18px">
              <Stack gap="4">
                <Flex justifyContent="space-between" alignItems="center">
                  <Text fontSize="1.0625rem" fontWeight="700" color="#111827">
                    {locale === 'hi' ? 'विकास कार्य प्रगति' : 'Development Works Progress'}
                  </Text>
                  <AppLinkButton
                    href={ROUTES.SARPANCH.PROJECTS}
                    variant="ghost"
                    size="sm"
                    endIcon={<LuArrowRight size={14} strokeWidth={ICON_STROKE_WIDTH} />}
                  >
                    {locale === 'hi' ? 'सभी कार्य' : 'All Works'}
                  </AppLinkButton>
                </Flex>

                <Stack gap="4">
                  {data.projects.slice(0, 3).map((project) => (
                    <SarpanchProgressBar
                      key={project.id}
                      label={`${project.code} • ${project.title[locale]}`}
                      percent={project.actualPercent}
                      delayed={project.status === 'DELAYED'}
                    />
                  ))}
                </Stack>
              </Stack>
            </BaseCard>

            {data.upcomingMeeting ? (
              <GramSabhaBanner
                eyebrow={locale === 'hi' ? 'आगामी ग्राम सभा' : 'Upcoming Gram Sabha'}
                title={data.upcomingMeeting.title[locale]}
                dateTimeText={`${data.upcomingMeeting.dateLabel[locale]} • ${data.upcomingMeeting.timeLabel[locale]}`}
                locationText={data.upcomingMeeting.venue[locale]}
                ctaLabel={locale === 'hi' ? 'कार्यसूची देखें' : 'View details'}
                ctaHref={ROUTES.SARPANCH.GRAM_SABHA_AGENDA(data.upcomingMeeting.id)}
              />
            ) : (
              <GramSabhaBanner
                eyebrow={locale === 'hi' ? 'ग्राम सभा पोर्टल' : 'Gram Sabha Portal'}
                title={locale === 'hi' ? 'ग्राम सभा बैठक एवं कार्यवृत्त' : 'Gram Sabha'}
                dateTimeText={todayLabel}
                locationText={locale === 'hi' ? 'पंचायत भवन, उमरवाड़ा' : 'Panchayat Bhavan, Umarwada'}
                ctaLabel={locale === 'hi' ? 'सभी बैठकें' : 'View details'}
                ctaHref={ROUTES.SARPANCH.GRAM_SABHA}
              />
            )}
          </Grid>

          {/* Shared Live Workforce, Attendance, Documents & Work Reports Overview */}
          <WorkforceDashboardSummarySection portal="sarpanch" />

          {data.recentActivity && data.recentActivity.length > 0 ? (
            <BaseCard bg="#FFFFFF" borderColor="#E7EDF3" borderRadius="18px">
              <Stack gap="3">
                <Text fontSize="1.0625rem" fontWeight="700" color="#111827">
                  {locale === 'hi' ? 'हाल की गतिविधियाँ' : 'Recent Activity'}
                </Text>
                <Grid templateColumns={{ base: '1fr', md: 'repeat(2, 1fr)' }} gap="3">
                  {data.recentActivity.map((act) => (
                    <Flex
                      key={act.id}
                      p="3"
                      borderRadius="12px"
                      bg="#EBF2F9"
                      borderWidth="1px"
                      borderColor="#E7EDF3"
                      justifyContent="space-between"
                      alignItems="center"
                      gap="3"
                    >
                      <Stack gap="0.5" minW="0">
                        <Text fontSize="0.875rem" fontWeight="600" color="#111827" truncate>
                          {act.title[locale]}
                        </Text>
                        <Text fontSize="0.75rem" color="#64748B" truncate>
                          {act.subtitle[locale]}
                        </Text>
                      </Stack>
                      <AppLinkButton href={act.href} variant="ghost" size="sm">
                        {locale === 'hi' ? 'खोलें' : 'Open'}
                      </AppLinkButton>
                    </Flex>
                  ))}
                </Grid>
              </Stack>
            </BaseCard>
          ) : null}
        </>
      ) : null}
    </Stack>
  );
}
