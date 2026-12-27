import { Badge, Box, Flex, HStack, SimpleGrid, Stack, Text } from '@chakra-ui/react';
import { useQuery } from '@tanstack/react-query';
import {
  LuActivity,
  LuArrowRight,
  LuBell,
  LuClipboardCheck,
  LuConstruction,
  LuFileText,
  LuHammer,
  LuRefreshCw,
  LuUserCheck,
  LuUsers,
} from 'react-icons/lu';
import { Link } from 'react-router-dom';
import { BaseCard } from '@/components/cards/base-card';
import { ErrorState } from '@/components/feedback/error-state';
import { DashboardSkeleton } from '@/components/feedback/skeletons';
import { AppButton, AppLinkButton } from '@/components/ui/button';
import { APP_CONFIG } from '@/config/app.config';
import { ROUTES } from '@/config/routes.config';
import { portalService } from '@/features/portals/services/portal.service';
import { PortalSectionCard, PortalStatusBadge } from '@/features/portals/components/PortalPrimitives';
import { useLocale } from '@/i18n/I18nContext';
import { QUERY_KEYS } from '@/lib/query-keys';
import { useMocksReady } from '@/mocks/MockProvider';
import { useAuthStore } from '@/store';
import { HEADER_GRADIENT_STYLE, ICON_STROKE_WIDTH, JIVNARA_SHADOWS, TRANSLUCENT_SURFACES } from '@/theme';
import type { AppLocale } from '@/types';
import { workforceService } from '../services/workforce.service';

export function MateDashboardView() {
  const locale = useLocale() as AppLocale;
  const mocksReady = useMocksReady();
  const user = useAuthStore((state) => state.user);

  const wfQuery = useQuery({
    queryKey: QUERY_KEYS.userScoped.workforceDashboard(user?.id ?? 'mate'),
    queryFn: () => workforceService.getDashboard(),
    enabled: mocksReady,
    refetchOnWindowFocus: true,
    refetchInterval: 20_000,
  });

  const notifQuery = useQuery({
    queryKey: QUERY_KEYS.userScoped.portalNotifications('mate'),
    queryFn: () => portalService.getNotifications('mate'),
    enabled: mocksReady,
    refetchOnWindowFocus: true,
  });

  if (!mocksReady || (wfQuery.isLoading && !wfQuery.data)) {
    return <DashboardSkeleton />;
  }

  if (wfQuery.isError || !wfQuery.data) {
    return (
      <ErrorState
        title={locale === 'hi' ? 'मेट डैशबोर्ड लोड नहीं हो सका' : 'Unable to load Mate Dashboard'}
        description={
          locale === 'hi'
            ? 'केंद्रीय डेटा प्राप्त करने में त्रुटि हुई। कृपया पुनः प्रयास करें।'
            : 'Could not load shared workforce data. Please retry.'
        }
        retryLabel={locale === 'hi' ? 'पुनः प्रयास करें' : 'Retry'}
        onRetry={() => void wfQuery.refetch()}
      />
    );
  }

  const { stats, projects, recentAttendance, recentLabours, recentWorkReports, pendingDocuments } =
    wfQuery.data;
  const unreadNotifs = (notifQuery.data?.items ?? []).slice(0, 4);

  const summaryCards = [
    {
      label: locale === 'hi' ? 'कुल आवंटित कार्य' : 'Total Assigned Projects',
      value: stats.totalAssignedProjects,
      tone: '#0F3D6E',
      bg: '#EBF2F9',
      href: '/mate/works',
    },
    {
      label: locale === 'hi' ? 'सक्रिय कार्य' : 'Active Projects',
      value: stats.activeProjects,
      tone: '#E65100',
      bg: '#FFF5EB',
      href: '/mate/works',
    },
    {
      label: locale === 'hi' ? 'पंजीकृत श्रमिक' : 'Total Registered Labourers',
      value: stats.totalRegisteredLabours,
      tone: '#0F3D6E',
      bg: '#EBF2F9',
      href: '/mate/labours',
    },
    {
      label: locale === 'hi' ? 'आज उपस्थित श्रमिक' : "Today's Present",
      value: stats.todayPresentCount,
      tone: '#138808',
      bg: '#ECF7EA',
      href: '/mate/attendance',
    },
    {
      label: locale === 'hi' ? 'आज अनुपस्थित' : "Today's Absent",
      value: stats.todayAbsentCount,
      tone: '#B91C1C',
      bg: '#FEE2E2',
      href: '/mate/attendance',
    },
    {
      label: locale === 'hi' ? 'अर्ध-दिवस श्रमिक' : 'Half-Day Labourers',
      value: stats.todayHalfDayCount,
      tone: '#E65100',
      bg: '#FFF5EB',
      href: '/mate/attendance',
    },
    {
      label: locale === 'hi' ? 'लंबित उपस्थिति' : 'Pending Attendance',
      value: stats.pendingAttendanceCount,
      tone: '#E65100',
      bg: '#FFF2E6',
      href: '/mate/attendance/history',
    },
    {
      label: locale === 'hi' ? 'प्रस्तुत उपस्थिति' : 'Submitted Attendance',
      value: stats.submittedAttendanceCount,
      tone: '#0F3D6E',
      bg: '#EBF2F9',
      href: '/mate/attendance/history',
    },
    {
      label: locale === 'hi' ? 'लंबित दस्तावेज़ जांच' : 'Pending Document Verification',
      value: stats.pendingDocumentsCount,
      tone: '#E65100',
      bg: '#FFF5EB',
      href: '/mate/documents',
    },
    {
      label: locale === 'hi' ? 'लंबित कार्य रिपोर्ट' : 'Pending Work Reports',
      value: stats.pendingWorkReportsCount,
      tone: '#E65100',
      bg: '#FFF2E6',
      href: '/mate/work-reports',
    },
    {
      label: locale === 'hi' ? 'पूर्ण कार्य' : 'Completed Projects',
      value: stats.completedProjects,
      tone: '#138808',
      bg: '#ECF7EA',
      href: '/mate/works',
    },
  ];

  return (
    <Stack gap="6">
      {/* Header Gradient Hero */}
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
              {locale === 'hi' ? 'मेट कार्यस्थल पोर्टल' : 'Mate Field Portal'} •{' '}
              {APP_CONFIG.activeVillage.name[locale]} • {stats.todayDateIst}
            </Box>
            <Text as="h1" fontSize={{ base: '1.5rem', md: '1.9rem' }} fontWeight="700" color="#0F3D6E">
              {locale === 'hi' ? `नमस्ते, ${user?.fullName ?? 'मेट'}` : `Welcome, ${user?.fullName ?? 'Mate'}`}
            </Text>
            <Text fontSize="0.95rem" color="#111827" maxW="660px">
              {locale === 'hi'
                ? 'श्रमिक प्रबंधन, दैनिक उपस्थिति चिन्हांकन, दस्तावेज़ अपलोड और कार्यस्थल प्रगति एक ही स्थान पर।'
                : 'Manage assigned worksites, registered labourers, daily attendance, documents, and daily work reports.'}
            </Text>
          </Stack>

          <HStack gap="2.5" flexWrap="wrap">
            <AppButton
              size="sm"
              variant="outline"
              onClick={() => void wfQuery.refetch()}
              loading={wfQuery.isFetching}
              startIcon={<LuRefreshCw size={15} strokeWidth={ICON_STROKE_WIDTH} />}
            >
              {locale === 'hi' ? 'ताज़ा करें' : 'Refresh'}
            </AppButton>
            <AppLinkButton href="/mate/attendance" variant="primary" size="md">
              <LuClipboardCheck size={17} strokeWidth={ICON_STROKE_WIDTH} />
              {locale === 'hi' ? 'आज की उपस्थिति दर्ज करें' : 'Mark Daily Attendance'}
            </AppLinkButton>
            <AppLinkButton href="/mate/labours" variant="outline" size="md">
              <LuUsers size={17} strokeWidth={ICON_STROKE_WIDTH} />
              {locale === 'hi' ? 'श्रमिक जोड़ें' : 'Register Labour'}
            </AppLinkButton>
          </HStack>
        </Flex>
      </Box>

      {/* 11 Live Summary KPI Cards */}
      <SimpleGrid columns={{ base: 2, sm: 3, lg: 4 }} gap={{ base: '3', md: '4' }}>
        {summaryCards.map((card) => (
          <Link key={card.label} to={card.href} style={{ textDecoration: 'none' }}>
            <Box
              h="full"
              borderRadius="16px"
              transition="all 0.15s ease"
              _hover={{ boxShadow: JIVNARA_SHADOWS.cardAndKpi, transform: 'translateY(-1px)' }}
            >
              <BaseCard
                bg="#FFFFFF"
                borderColor="#E7EDF3"
                borderRadius="16px"
              >
              <Stack gap="1.5">
                <Text fontSize="0.75rem" fontWeight="600" color="#64748B" lineHeight="1.35">
                  {card.label}
                </Text>
                <HStack justifyContent="space-between" alignItems="center">
                  <Text fontSize={{ base: '1.5rem', md: '1.75rem' }} fontWeight="800" color={card.tone}>
                    {card.value}
                  </Text>
                  <Box px="2" py="0.5" borderRadius="full" bg={card.bg} color={card.tone} fontSize="xs" fontWeight="700">
                    {locale === 'hi' ? 'खोलें' : 'View'}
                  </Box>
                </HStack>
              </Stack>
            </BaseCard>
            </Box>
          </Link>
        ))}
      </SimpleGrid>

      {/* Today's Assigned Works + Quick Actions */}
      <SimpleGrid columns={{ base: 1, lg: 2 }} gap="5">
        <PortalSectionCard
          title={locale === 'hi' ? 'आज के आवंटित विकास कार्य' : "Today's Assigned Works"}
          subtitle={
            locale === 'hi'
              ? 'केवल आपके लिए निर्धारित पंचायत कार्य एवं प्रगति'
              : 'Authorized Gram Panchayat works assigned to you'
          }
          action={
            <AppLinkButton href="/mate/works" size="sm" variant="ghost">
              {locale === 'hi' ? 'सभी देखें' : 'View All'} <LuArrowRight size={14} />
            </AppLinkButton>
          }
        >
          <Stack gap="3">
            {projects.map((p) => (
              <Box key={p.id} p="3.5" borderRadius="14px" borderWidth="1px" borderColor="#E7EDF3" bg="#FDFBF7">
                <Flex justifyContent="space-between" alignItems="flex-start" gap="2" flexWrap="wrap">
                  <Stack gap="0.5" flex="1" minW="200px">
                    <HStack gap="2">
                      <Badge bg="#EBF2F9" color="#0F3D6E" borderRadius="full" px="2">
                        {p.workCode}
                      </Badge>
                      <Badge bg="#FFF2E6" color="#E65100" borderRadius="full" px="2">
                        {locale === 'hi' ? `वार्ड ${p.wardNumber}` : `Ward ${p.wardNumber}`}
                      </Badge>
                    </HStack>
                    <Text fontWeight="700" color="#111827" fontSize="0.9375rem">
                      {p.title[locale]}
                    </Text>
                    <Text fontSize="xs" color="#64748B">
                      <LuHammer size={12} style={{ display: 'inline', marginInlineEnd: '4px' }} />
                      {p.worksiteName[locale]} • {locale === 'hi' ? 'प्रगति' : 'Progress'}: {p.progressPct}%
                    </Text>
                  </Stack>
                  <PortalStatusBadge
                    tone={p.status === 'COMPLETED' ? 'completed' : 'inProgress'}
                    label={p.status}
                  />
                </Flex>
              </Box>
            ))}
          </Stack>
        </PortalSectionCard>

        {/* Recent Attendance Submissions */}
        <PortalSectionCard
          title={locale === 'hi' ? 'हाल की उपस्थिति प्रविष्टियाँ' : 'Recent Attendance'}
          subtitle={locale === 'hi' ? 'ड्राफ्ट, प्रस्तुत और GRS सत्यापन स्थिति' : 'Draft, submitted, and GRS verification status'}
          action={
            <AppLinkButton href="/mate/attendance/history" size="sm" variant="ghost">
              {locale === 'hi' ? 'इतिहास' : 'History'} <LuArrowRight size={14} />
            </AppLinkButton>
          }
        >
          <Stack gap="2.5">
            {recentAttendance.length === 0 ? (
              <Text fontSize="sm" color="#64748B">
                {locale === 'hi' ? 'अभी तक कोई उपस्थिति प्रविष्टि नहीं।' : 'No attendance records yet.'}
              </Text>
            ) : (
              recentAttendance.map((sheet) => (
                <Box key={sheet.id} p="3" borderRadius="12px" borderWidth="1px" borderColor="#E7EDF3" bg="#FFFFFF">
                  <Flex justifyContent="space-between" alignItems="center" gap="2" flexWrap="wrap">
                    <Stack gap="0">
                      <Text fontWeight="700" fontSize="sm" color="#111827">
                        {sheet.sheetCode} • {sheet.attendanceDate}
                      </Text>
                      <Text fontSize="xs" color="#64748B">
                        {sheet.projectTitle[locale]} — {locale === 'hi' ? 'उपस्थित' : 'Present'}: {sheet.presentCount} / {sheet.totalCount}
                      </Text>
                    </Stack>
                    <PortalStatusBadge
                      tone={
                        sheet.status === 'VERIFIED'
                          ? 'completed'
                          : sheet.status === 'REJECTED'
                            ? 'rejected'
                            : sheet.status === 'SUBMITTED'
                              ? 'inProgress'
                              : 'pending'
                      }
                      label={sheet.status}
                    />
                  </Flex>
                </Box>
              ))
            )}
          </Stack>
        </PortalSectionCard>
      </SimpleGrid>

      {/* Recent Labour Registrations + Daily Work Reports + Notifications */}
      <SimpleGrid columns={{ base: 1, lg: 3 }} gap="5">
        <PortalSectionCard
          title={locale === 'hi' ? 'नवीन श्रमिक पंजीकरण' : 'Recent Labour Registrations'}
          action={
            <AppLinkButton href="/mate/labours" size="sm" variant="ghost">
              <LuUserCheck size={14} />
            </AppLinkButton>
          }
        >
          <Stack gap="2.5">
            {recentLabours.slice(0, 4).map((l) => (
              <Flex key={l.id} justifyContent="space-between" alignItems="center" p="2.5" borderRadius="10px" bg="#FDFBF7" borderWidth="1px" borderColor="#E7EDF3">
                <Stack gap="0">
                  <Text fontSize="sm" fontWeight="700" color="#111827">{l.fullName}</Text>
                  <Text fontSize="xs" color="#64748B">{l.labourCode} • {l.category}</Text>
                </Stack>
                <Badge bg="#ECF7EA" color="#138808" borderRadius="full">{l.status}</Badge>
              </Flex>
            ))}
          </Stack>
        </PortalSectionCard>

        <PortalSectionCard
          title={locale === 'hi' ? 'दैनिक कार्य अपडेट' : 'Daily Work Updates'}
          action={
            <AppLinkButton href="/mate/work-reports" size="sm" variant="ghost">
              <LuActivity size={14} />
            </AppLinkButton>
          }
        >
          <Stack gap="2.5">
            {recentWorkReports.slice(0, 4).map((rep) => (
              <Box key={rep.id} p="2.5" borderRadius="10px" bg="#FDFBF7" borderWidth="1px" borderColor="#E7EDF3">
                <Flex justifyContent="space-between" fontSize="xs" color="#0F3D6E" fontWeight="700">
                  <span>{rep.reportCode}</span>
                  <span>{rep.updatedProgressPct}%</span>
                </Flex>
                <Text fontSize="xs" color="#111827" mt="1">{rep.workCompletedSummary}</Text>
              </Box>
            ))}
          </Stack>
        </PortalSectionCard>

        <PortalSectionCard
          title={locale === 'hi' ? 'लंबित कार्य व सूचनाएं' : 'Pending Tasks & Alerts'}
          action={
            <AppLinkButton href={ROUTES.MATE.NOTIFICATIONS} size="sm" variant="ghost">
              <LuBell size={14} />
            </AppLinkButton>
          }
        >
          <Stack gap="2.5">
            {pendingDocuments.filter((d) => d.status !== 'VERIFIED').slice(0, 2).map((doc) => (
              <Link key={doc.id} to="/mate/documents" style={{ textDecoration: 'none' }}>
                <Box p="2.5" borderRadius="10px" bg="#FFF5EB" borderWidth="1px" borderColor="#F5C496">
                  <HStack gap="1.5" color="#E65100" fontSize="xs" fontWeight="700">
                    <LuFileText size={13} />
                    <span>{doc.documentCode} • {doc.status}</span>
                  </HStack>
                  <Text fontSize="xs" color="#111827" mt="0.5">{doc.labourName}</Text>
                </Box>
              </Link>
            ))}
            {unreadNotifs.map((n) => (
              <Box key={n.id} p="2.5" borderRadius="10px" bg="#EBF2F9" borderWidth="1px" borderColor="#DCE5EE">
                <Text fontSize="xs" fontWeight="700" color="#0F3D6E">{n.title[locale]}</Text>
                <Text fontSize="xs" color="#64748B">{n.message[locale]}</Text>
              </Box>
            ))}
            {stats.pendingWorkReportsCount > 0 ? (
              <Link to="/mate/work-reports" style={{ textDecoration: 'none' }}>
                <Box p="2.5" borderRadius="10px" bg="#FFF2E6" borderWidth="1px" borderColor="#E65100">
                  <HStack gap="1.5" color="#E65100" fontSize="xs" fontWeight="700">
                    <LuConstruction size={13} />
                    <span>
                      {locale === 'hi'
                        ? `${stats.pendingWorkReportsCount} कार्य रिपोर्ट आज शेष हैं`
                        : `${stats.pendingWorkReportsCount} daily work report(s) due today`}
                    </span>
                  </HStack>
                </Box>
              </Link>
            ) : null}
          </Stack>
        </PortalSectionCard>
      </SimpleGrid>
    </Stack>
  );
}
