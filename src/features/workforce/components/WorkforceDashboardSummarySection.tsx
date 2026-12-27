import { Badge, Box, Flex, HStack, SimpleGrid, Stack, Text } from '@chakra-ui/react';
import { useQuery } from '@tanstack/react-query';
import { LuArrowRight, LuRefreshCw } from 'react-icons/lu';
import { BaseCard } from '@/components/cards/base-card';
import { ErrorState } from '@/components/feedback/error-state';
import { CardSkeleton } from '@/components/feedback/skeletons';
import { AppButton, AppLinkButton } from '@/components/ui/button';
import { useLocale } from '@/i18n/I18nContext';
import { QUERY_KEYS } from '@/lib/query-keys';
import { useMocksReady } from '@/mocks/MockProvider';
import { useAuthStore } from '@/store';
import { ICON_STROKE_WIDTH, JIVNARA_SHADOWS } from '@/theme';
import type { AppLocale } from '@/types';
import { workforceService } from '../services/workforce.service';

export function WorkforceDashboardSummarySection({
  portal,
}: {
  portal: 'grs' | 'sachiv' | 'sarpanch';
}) {
  const locale = useLocale() as AppLocale;
  const mocksReady = useMocksReady();
  const user = useAuthStore((s) => s.user);

  const wfQuery = useQuery({
    queryKey: QUERY_KEYS.userScoped.workforceDashboard(`${portal}-${user?.id ?? 'staff'}`),
    queryFn: () => workforceService.getDashboard(),
    enabled: mocksReady,
    refetchOnWindowFocus: true,
    refetchInterval: 20_000,
  });

  if (!mocksReady || (wfQuery.isLoading && !wfQuery.data)) {
    return <CardSkeleton count={2} />;
  }

  if (wfQuery.isError || !wfQuery.data) {
    return (
      <ErrorState
        title={locale === 'hi' ? 'श्रमिक एवं उपस्थिति डेटा लोड नहीं हो सका' : 'Unable to load Labour & Attendance Overview'}
        description={locale === 'hi' ? 'कृपया पुनः प्रयास करें।' : 'Please retry.'}
        onRetry={() => void wfQuery.refetch()}
      />
    );
  }

  const { stats, recentAttendance, recentWorkReports, projects } = wfQuery.data;
  const basePrefix = `/${portal}`;
  const docRoute = portal === 'grs' ? '/grs/documents' : `/${portal}/labour-documents`;

  const kpiCards = [
    ...(portal === 'grs'
      ? [
          {
            label: locale === 'hi' ? 'सक्रिय मेट' : 'Total Mates',
            value: stats.totalMatesCount,
            tone: '#0F3D6E',
            bg: '#EBF2F9',
          },
        ]
      : []),
    {
      label: locale === 'hi' ? 'कुल पंजीकृत श्रमिक' : 'Total Registered Labourers',
      value: stats.totalRegisteredLabours,
      tone: '#0F3D6E',
      bg: '#EBF2F9',
    },
    {
      label: locale === 'hi' ? 'आज उपस्थित श्रमिक' : "Today's Present Labourers",
      value: stats.todayPresentCount,
      tone: '#138808',
      bg: '#ECF7EA',
    },
    {
      label: locale === 'hi' ? 'आज अनुपस्थित' : "Today's Absent",
      value: stats.todayAbsentCount,
      tone: '#B91C1C',
      bg: '#FEE2E2',
    },
    {
      label: locale === 'hi' ? 'अर्ध-दिवस श्रमिक' : 'Half-Day Labourers',
      value: stats.todayHalfDayCount,
      tone: '#E65100',
      bg: '#FFF5EB',
    },
    {
      label: locale === 'hi' ? 'सक्रिय कार्यस्थल' : 'Active Worksites',
      value: stats.activeProjects,
      tone: '#0F3D6E',
      bg: '#EBF2F9',
    },
    {
      label: locale === 'hi' ? 'प्रस्तुत उपस्थिति (लंबित जांच)' : 'Attendance Submitted (Pending)',
      value: stats.submittedAttendanceCount,
      tone: '#E65100',
      bg: '#FFF2E6',
    },
    {
      label: locale === 'hi' ? 'सत्यापित उपस्थिति' : 'Verified Attendance',
      value: stats.verifiedAttendanceCount,
      tone: '#138808',
      bg: '#ECF7EA',
    },
    ...(portal === 'grs'
      ? [
          {
            label: locale === 'hi' ? 'अस्वीकृत उपस्थिति' : 'Rejected Attendance',
            value: stats.rejectedAttendanceCount,
            tone: '#B91C1C',
            bg: '#FEE2E2',
          },
        ]
      : []),
    {
      label: locale === 'hi' ? 'लंबित श्रमिक दस्तावेज़' : 'Pending Labour Documents',
      value: stats.pendingDocumentsCount,
      tone: '#E65100',
      bg: '#FFF5EB',
    },
  ];

  return (
    <BaseCard bg="#FFFFFF" borderColor="#E7EDF3" borderRadius="18px" boxShadow={JIVNARA_SHADOWS.cardAndKpi}>
      <Stack gap="5">
        <Flex justifyContent="space-between" alignItems="center" flexWrap="wrap" gap="3">
          <Stack gap="0.5">
            <Text as="h2" fontSize={{ base: '1.15rem', md: '1.35rem' }} fontWeight="700" color="#0F3D6E">
              {locale === 'hi'
                ? 'श्रमिक, दैनिक उपस्थिति व कार्यस्थल अवलोकन (केंद्रीय लाइव डेटा)'
                : 'Labour, Daily Attendance & Worksite Overview (Shared Live Sync)'}
            </Text>
            <Text fontSize="xs" color="#64748B">
              {locale === 'hi'
                ? 'मेट द्वारा दर्ज उपस्थिति, दस्तावेज़ व दैनिक रिपोर्ट स्वतः सिंक होती हैं — असत्यापित प्रविष्टियाँ अलग दर्शित हैं।'
                : 'Automatically synced from Mate submissions. Submitted (pending) and Verified records remain strictly separated.'}
            </Text>
          </Stack>

          <HStack gap="2" flexWrap="wrap">
            <AppButton
              size="sm"
              variant="outline"
              onClick={() => void wfQuery.refetch()}
              loading={wfQuery.isFetching}
              startIcon={<LuRefreshCw size={14} strokeWidth={ICON_STROKE_WIDTH} />}
            >
              {locale === 'hi' ? 'ताज़ा करें' : 'Refresh'}
            </AppButton>
            <AppLinkButton href={`${basePrefix}/attendance`} size="sm" variant="primary">
              {locale === 'hi' ? 'उपस्थिति रिपोर्ट' : 'Attendance Reports'} <LuArrowRight size={14} />
            </AppLinkButton>
            <AppLinkButton href={`${basePrefix}/labours`} size="sm" variant="outline">
              {locale === 'hi' ? 'श्रमिक सूची' : 'Labours'}
            </AppLinkButton>
            <AppLinkButton href={docRoute} size="sm" variant="outline">
              {locale === 'hi' ? 'दस्तावेज़' : 'Documents'}
            </AppLinkButton>
            <AppLinkButton href={`${basePrefix}/work-reports`} size="sm" variant="outline">
              {locale === 'hi' ? 'कार्य रिपोर्ट' : 'Work Reports'}
            </AppLinkButton>
          </HStack>
        </Flex>

        {/* Summary Cards Grid */}
        <SimpleGrid columns={{ base: 2, sm: 3, lg: 5 }} gap="3">
          {kpiCards.map((card) => (
            <Box key={card.label} p="3.5" borderRadius="14px" borderWidth="1px" borderColor="#E7EDF3" bg="#FDFBF7">
              <Text fontSize="0.72rem" fontWeight="600" color="#64748B" lineHeight="1.35">
                {card.label}
              </Text>
              <HStack justifyContent="space-between" alignItems="center" mt="1.5">
                <Text fontSize="1.5rem" fontWeight="800" color={card.tone}>{card.value}</Text>
                <Box w="10px" h="10px" borderRadius="full" bg={card.tone} />
              </HStack>
            </Box>
          ))}
        </SimpleGrid>

        {/* Project-Wise & Mate-Wise Attendance + Daily Work Reports */}
        <SimpleGrid columns={{ base: 1, lg: 2 }} gap="4">
          <Box borderRadius="14px" borderWidth="1px" borderColor="#E7EDF3" p="3.5" bg="#FFFFFF">
            <Flex justifyContent="space-between" alignItems="center" mb="2.5">
              <Text fontWeight="700" fontSize="sm" color="#0F3D6E">
                {locale === 'hi' ? 'नवीनतम मस्टर उपस्थिति (प्रोजेक्ट व मेट अनुसार)' : 'Recent Attendance Reports (Project & Mate)'}
              </Text>
              <AppLinkButton href={`${basePrefix}/attendance`} size="sm" variant="ghost">
                {locale === 'hi' ? 'सभी देखें' : 'View All'}
              </AppLinkButton>
            </Flex>
            <Box overflowX="auto">
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8rem' }}>
                <thead>
                  <tr style={{ backgroundColor: '#EBF2F9', color: '#0F3D6E' }}>
                    <th style={{ textAlign: 'left', padding: '8px' }}>{locale === 'hi' ? 'कार्य / मेट' : 'Project & Mate'}</th>
                    <th style={{ textAlign: 'left', padding: '8px' }}>{locale === 'hi' ? 'तिथि' : 'Date'}</th>
                    <th style={{ textAlign: 'left', padding: '8px' }}>P / A / H</th>
                    <th style={{ textAlign: 'left', padding: '8px' }}>{locale === 'hi' ? 'स्थिति' : 'Status'}</th>
                  </tr>
                </thead>
                <tbody>
                  {recentAttendance.slice(0, 5).map((sheet) => (
                    <tr key={sheet.id} style={{ borderBottom: '1px solid #E7EDF3' }}>
                      <td style={{ padding: '8px' }}>
                        <Text fontWeight="700" color="#111827">{sheet.workCode} • {sheet.worksiteName[locale]}</Text>
                        <Text fontSize="2xs" color="#64748B">{sheet.mateName} • Ward {sheet.wardNumber}</Text>
                      </td>
                      <td style={{ padding: '8px' }}>{sheet.attendanceDate}</td>
                      <td style={{ padding: '8px', fontWeight: 700 }}>
                        <span style={{ color: '#138808' }}>{sheet.presentCount}</span> /{' '}
                        <span style={{ color: '#B91C1C' }}>{sheet.absentCount}</span> /{' '}
                        <span style={{ color: '#E65100' }}>{sheet.halfDayCount}</span>
                      </td>
                      <td style={{ padding: '8px' }}>
                        <Badge
                          bg={sheet.status === 'VERIFIED' ? '#ECF7EA' : sheet.status === 'REJECTED' ? '#FEE2E2' : '#FFF2E6'}
                          color={sheet.status === 'VERIFIED' ? '#138808' : sheet.status === 'REJECTED' ? '#B91C1C' : '#E65100'}
                          fontSize="2xs"
                          borderRadius="full"
                        >
                          {sheet.status}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Box>
          </Box>

          <Box borderRadius="14px" borderWidth="1px" borderColor="#E7EDF3" p="3.5" bg="#FFFFFF">
            <Flex justifyContent="space-between" alignItems="center" mb="2.5">
              <Text fontWeight="700" fontSize="sm" color="#0F3D6E">
                {locale === 'hi' ? 'दैनिक कार्य रिपोर्ट व परियोजना प्रगति' : 'Daily Work Reports & Progress'}
              </Text>
              <AppLinkButton href={`${basePrefix}/work-reports`} size="sm" variant="ghost">
                {locale === 'hi' ? 'सभी देखें' : 'View All'}
              </AppLinkButton>
            </Flex>
            <Stack gap="2.5">
              {recentWorkReports.slice(0, 3).map((rep) => (
                <Box key={rep.id} p="2.5" borderRadius="10px" bg="#FDFBF7" borderWidth="1px" borderColor="#E7EDF3">
                  <Flex justifyContent="space-between" fontSize="xs" fontWeight="700" color="#0F3D6E">
                    <span>{rep.reportCode} • {rep.workCode} ({rep.submittedByName})</span>
                    <Badge bg="#ECF7EA" color="#138808">{rep.updatedProgressPct}%</Badge>
                  </Flex>
                  <Text fontSize="xs" color="#111827" mt="1">{rep.workCompletedSummary}</Text>
                </Box>
              ))}
              {projects.slice(0, 2).map((p) => (
                <Flex key={p.id} justifyContent="space-between" alignItems="center" px="2.5" py="1.5" borderRadius="8px" bg="#EBF2F9">
                  <Text fontSize="xs" fontWeight="700" color="#0F3D6E">{p.workCode} — {p.title[locale]}</Text>
                  <Badge bg="#FFFFFF" color="#0F3D6E">{p.progressPct}% ({p.status})</Badge>
                </Flex>
              ))}
            </Stack>
          </Box>
        </SimpleGrid>
      </Stack>
    </BaseCard>
  );
}
