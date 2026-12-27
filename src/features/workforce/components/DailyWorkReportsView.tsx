import { Badge, Box, Flex, HStack, SimpleGrid, Stack, Text } from '@chakra-ui/react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import { LuFileCheck, LuPlus } from 'react-icons/lu';
import { BaseCard } from '@/components/cards/base-card';
import { EmptyState } from '@/components/feedback/empty-state';
import { ErrorState } from '@/components/feedback/error-state';
import { TableSkeleton } from '@/components/feedback/skeletons';
import { appToaster } from '@/components/feedback/toast';
import { SelectField } from '@/components/forms/select-field';
import { TextField } from '@/components/forms/text-field';
import { TextareaField } from '@/components/forms/textarea-field';
import { AppButton } from '@/components/ui/button';
import { AppApiError } from '@/services/api/errors';
import { useLocale } from '@/i18n/I18nContext';
import { QUERY_KEYS } from '@/lib/query-keys';
import { useMocksReady } from '@/mocks/MockProvider';
import { useAuthStore } from '@/store';
import { HEADER_GRADIENT_STYLE, JIVNARA_SHADOWS } from '@/theme';
import { PERMISSIONS, type AppLocale } from '@/types';
import { hasPermission } from '@/utils/permissions';
import { getTodayIstIso, invalidateWorkforceCaches } from '../query-utils';
import { workforceService } from '../services/workforce.service';
import type { WorkMediaStage } from '../types';

export function DailyWorkReportsView({ portalLabel }: { portalLabel: { hi: string; en: string } }) {
  const locale = useLocale() as AppLocale;
  const mocksReady = useMocksReady();
  const queryClient = useQueryClient();
  const activeRole = useAuthStore((s) => s.activeRole);
  const canCreate = hasPermission(activeRole, PERMISSIONS.WORK_REPORT_CREATE);

  const todayIst = useMemo(() => getTodayIstIso(), []);
  const [filterProjectId, setFilterProjectId] = useState('ALL');
  const [projectId, setProjectId] = useState('');
  const [reportDate, setReportDate] = useState(todayIst);
  const [workCompletedSummary, setWorkCompletedSummary] = useState('');
  const [updatedProgressPct, setUpdatedProgressPct] = useState('');
  const [materialsUsed, setMaterialsUsed] = useState('');
  const [worksiteIssues, setWorksiteIssues] = useState('');
  const [remarks, setRemarks] = useState('');
  const [photoStage, setPhotoStage] = useState<WorkMediaStage>('DURING');
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const projectsQuery = useQuery({
    queryKey: QUERY_KEYS.userScoped.workforceProjects(activeRole ?? 'staff'),
    queryFn: () => workforceService.getProjects(),
    enabled: mocksReady,
  });

  const sheetsQuery = useQuery({
    queryKey: QUERY_KEYS.userScoped.workforceAttendance({ scope: 'report-autofill' }),
    queryFn: () => workforceService.getAttendanceSheets(),
    enabled: mocksReady,
    refetchOnWindowFocus: true,
  });

  const reportsQuery = useQuery({
    queryKey: QUERY_KEYS.userScoped.workforceWorkReports({ filterProjectId }),
    queryFn: () =>
      workforceService.getWorkReports(filterProjectId === 'ALL' ? undefined : filterProjectId),
    enabled: mocksReady,
    refetchOnWindowFocus: true,
    refetchInterval: 20_000,
  });

  const projects = projectsQuery.data?.items ?? [];
  const activeProjectId = projectId || projects.find((p) => p.status !== 'COMPLETED')?.id || projects[0]?.id || '';
  const activeProject = projects.find((p) => p.id === activeProjectId);
  const matchingAttendance = (sheetsQuery.data?.items ?? []).find(
    (s) => s.projectId === activeProjectId && s.attendanceDate === reportDate && s.status !== 'REJECTED',
  );

  const createMutation = useMutation({
    mutationFn: async () => {
      const photoFileIds: string[] = [];
      if (photoFile) {
        const up = await workforceService.uploadPrivateFile(photoFile, 'WORK_PHOTO');
        photoFileIds.push(up.fileId);
      }
      return workforceService.createWorkReport({
        projectId: activeProjectId,
        worksiteName: activeProject?.worksiteName[locale],
        reportDate,
        workCompletedSummary,
        updatedProgressPct: updatedProgressPct ? Number(updatedProgressPct) : (activeProject?.progressPct ?? 0),
        materialsUsed,
        worksiteIssues,
        remarks,
        photoFileIds,
        photoStage,
      });
    },
    onSuccess: (res) => {
      invalidateWorkforceCaches(queryClient);
      setWorkCompletedSummary('');
      setMaterialsUsed('');
      setWorksiteIssues('');
      setRemarks('');
      setPhotoFile(null);
      setFormError(null);
      appToaster.create({
        type: 'success',
        title:
          locale === 'hi'
            ? `कार्य रिपोर्ट प्रस्तुत: ${res.report.reportCode}`
            : `Work report submitted: ${res.report.reportCode}`,
      });
    },
    onError: (err) => {
      setFormError(err instanceof AppApiError ? err.message : 'Failed to submit work report.');
    },
  });

  const reports = reportsQuery.data?.items ?? [];

  return (
    <Stack gap="5">
      <Box
        borderRadius="18px"
        borderWidth="1px"
        borderColor="#E7EDF3"
        p={{ base: '4', md: '5' }}
        boxShadow={JIVNARA_SHADOWS.cardAndKpi}
        style={HEADER_GRADIENT_STYLE}
      >
        <Stack gap="1">
          <Text fontSize="xs" fontWeight="700" color="#0F3D6E">
            {portalLabel[locale]} / {locale === 'hi' ? 'दैनिक कार्य रिपोर्ट' : 'Daily Work Reports'}
          </Text>
          <Text as="h1" fontSize={{ base: '1.35rem', md: '1.65rem' }} fontWeight="700" color="#0F3D6E">
            {locale === 'hi' ? 'दैनिक कार्य प्रगति एवं स्थल रिपोर्ट' : 'Daily Worksite Progress Reports'}
          </Text>
        </Stack>
      </Box>

      {/* Mate Daily Work Report Submission Form */}
      {canCreate ? (
        <BaseCard bg="#FFFFFF" borderColor="#E7EDF3" borderRadius="16px">
          <Stack gap="4">
            <HStack gap="2" color="#0F3D6E">
              <LuPlus size={18} />
              <Text fontWeight="700" fontSize="md">
                {locale === 'hi' ? 'आज की दैनिक कार्य रिपोर्ट दर्ज करें' : 'Submit Daily Work Report'}
              </Text>
            </HStack>

            {formError ? (
              <Box p="3" borderRadius="10px" bg="#FEE2E2" color="#B91C1C" fontSize="sm">
                {formError}
              </Box>
            ) : null}

            <SimpleGrid columns={{ base: 1, md: 3 }} gap="3.5">
              <SelectField
                label={locale === 'hi' ? 'आवंटित परियोजना' : 'Assigned Project'}
                value={activeProjectId}
                onChange={(val) => {
                  setProjectId(val);
                  const found = projects.find((p) => p.id === val);
                  if (found) setUpdatedProgressPct(String(found.progressPct));
                }}
                options={projects.map((p) => ({ value: p.id, label: `${p.workCode} — ${p.title[locale]}` }))}
              />
              <TextField
                name="dwr-date"
                type="date"
                label={locale === 'hi' ? 'रिपोर्ट तिथि' : 'Report Date'}
                value={reportDate}
                onChange={(e) => setReportDate(e.target.value)}
              />
              <Box p="3" borderRadius="12px" bg="#EBF2F9" borderWidth="1px" borderColor="#DCE5EE">
                <Text fontSize="xs" fontWeight="700" color="#0F3D6E">
                  {locale === 'hi' ? 'स्वतः प्राप्त आज की उपस्थिति' : 'Auto-Linked Attendance Counts'}
                </Text>
                <Text fontSize="sm" fontWeight="700" color="#111827" mt="1">
                  {matchingAttendance
                    ? `${locale === 'hi' ? 'उपस्थित' : 'Present'}: ${matchingAttendance.presentCount} | ${locale === 'hi' ? 'अनुपस्थित' : 'Absent'}: ${matchingAttendance.absentCount} | ${locale === 'hi' ? 'अर्ध' : 'Half'}: ${matchingAttendance.halfDayCount}`
                    : locale === 'hi'
                      ? 'इस तिथि की उपस्थिति अभी प्रस्तुत नहीं'
                      : 'No submitted attendance yet for this date'}
                </Text>
              </Box>
            </SimpleGrid>

            <SimpleGrid columns={{ base: 1, sm: 3 }} gap="3.5">
              <TextField
                name="dwr-cur-prog"
                label={locale === 'hi' ? 'वर्तमान प्रगति (%)' : 'Current Progress (%)'}
                value={String(activeProject?.progressPct ?? 0)}
                readOnly
              />
              <TextField
                name="dwr-next-prog"
                type="number"
                label={locale === 'hi' ? 'अद्यतन प्रगति (%)' : 'Updated Progress (%)'}
                placeholder={String(activeProject?.progressPct ?? 0)}
                value={updatedProgressPct}
                onChange={(e) => setUpdatedProgressPct(e.target.value)}
              />
              <SelectField
                label={locale === 'hi' ? 'फ़ोटो चरण' : 'Photo Stage'}
                value={photoStage}
                onChange={(val) => setPhotoStage(val as WorkMediaStage)}
                options={[
                  { value: 'BEFORE', label: 'BEFORE' },
                  { value: 'DURING', label: 'DURING' },
                  { value: 'AFTER', label: 'AFTER' },
                ]}
              />
            </SimpleGrid>

            <TextareaField
              name="dwr-summary"
              label={locale === 'hi' ? 'आज पूर्ण किया गया कार्य' : 'Work Completed Today'}
              placeholder={locale === 'hi' ? 'आज हुए कार्य का स्पष्ट विवरण लिखें...' : 'Describe physical work completed today...'}
              value={workCompletedSummary}
              onChange={(e) => setWorkCompletedSummary(e.target.value)}
              required
            />

            <SimpleGrid columns={{ base: 1, sm: 3 }} gap="3.5">
              <TextField
                name="dwr-materials"
                label={locale === 'hi' ? 'उपयोग सामग्री' : 'Materials Used'}
                value={materialsUsed}
                onChange={(e) => setMaterialsUsed(e.target.value)}
              />
              <TextField
                name="dwr-issues"
                label={locale === 'hi' ? 'कार्यस्थल समस्याएं' : 'Worksite Issues'}
                value={worksiteIssues}
                onChange={(e) => setWorksiteIssues(e.target.value)}
              />
              <Stack gap="1">
                <Text fontSize="sm" fontWeight="600" color="#0F3D6E">
                  {locale === 'hi' ? 'कार्यस्थल फ़ोटो (वैकल्पिक)' : 'Worksite Photo'}
                </Text>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => setPhotoFile(e.target.files?.[0] ?? null)}
                />
              </Stack>
            </SimpleGrid>

            <Flex justifyContent="flex-end">
              <AppButton
                variant="primary"
                loading={createMutation.isPending}
                disabled={workCompletedSummary.trim().length < 4}
                onClick={() => createMutation.mutate()}
                startIcon={<LuFileCheck size={16} />}
              >
                {locale === 'hi' ? 'रिपोर्ट जमा करें' : 'Submit Daily Work Report'}
              </AppButton>
            </Flex>
          </Stack>
        </BaseCard>
      ) : null}

      {/* Shared Reports List */}
      <BaseCard bg="#FFFFFF" borderColor="#E7EDF3" borderRadius="16px">
        <Stack gap="4">
          <Flex justifyContent="space-between" alignItems="center" flexWrap="wrap" gap="3">
            <Text fontWeight="700" color="#0F3D6E">
              {locale === 'hi' ? 'प्रस्तुत दैनिक कार्य रिपोर्ट अभिलेख' : 'Submitted Daily Work Reports'}
            </Text>
            <Box w={{ base: 'full', sm: '280px' }}>
              <SelectField
                label={locale === 'hi' ? 'परियोजना फ़िल्टर' : 'Filter by Project'}
                value={filterProjectId}
                onChange={(val) => setFilterProjectId(val)}
                options={[
                  { value: 'ALL', label: locale === 'hi' ? 'सभी परियोजनाएं' : 'All Projects' },
                  ...projects.map((p) => ({ value: p.id, label: `${p.workCode} — ${p.title[locale]}` })),
                ]}
              />
            </Box>
          </Flex>

          {reportsQuery.isLoading ? (
            <TableSkeleton rows={4} />
          ) : reportsQuery.isError ? (
            <ErrorState
              title={locale === 'hi' ? 'रिपोर्ट लोड नहीं हुई' : 'Failed to load reports'}
              description={locale === 'hi' ? 'पुनः प्रयास करें।' : 'Please try again.'}
              onRetry={() => void reportsQuery.refetch()}
            />
          ) : reports.length === 0 ? (
            <EmptyState
              title={locale === 'hi' ? 'अभी कोई कार्य रिपोर्ट नहीं' : 'No daily work reports yet'}
              description={locale === 'hi' ? 'मेट द्वारा सबमिट रिपोर्ट यहां दिखाई देंगी।' : 'Submitted daily reports appear here automatically.'}
            />
          ) : (
            <Stack gap="3">
              {reports.map((rep) => (
                <Box key={rep.id} p="4" borderRadius="14px" borderWidth="1px" borderColor="#E7EDF3" bg="#FDFBF7">
                  <Flex justifyContent="space-between" alignItems="flex-start" flexWrap="wrap" gap="2">
                    <Stack gap="0.5">
                      <HStack gap="2" flexWrap="wrap">
                        <Badge bg="#EBF2F9" color="#0F3D6E" borderRadius="full">{rep.reportCode}</Badge>
                        <Badge bg="#FFF2E6" color="#E65100" borderRadius="full">{rep.workCode}</Badge>
                        <Badge bg="#ECF7EA" color="#138808" borderRadius="full">{rep.updatedProgressPct}%</Badge>
                      </HStack>
                      <Text fontWeight="700" color="#111827">{rep.projectTitle[locale]}</Text>
                      <Text fontSize="xs" color="#64748B">
                        {rep.reportDate} • {rep.submittedByName} • {locale === 'hi' ? 'उपस्थित श्रमिक' : 'Present'}: {rep.presentCount}
                      </Text>
                    </Stack>
                  </Flex>
                  <Text fontSize="sm" color="#111827" mt="2">{rep.workCompletedSummary}</Text>
                  {rep.materialsUsed ? (
                    <Text fontSize="xs" color="#64748B" mt="1">
                      <strong>{locale === 'hi' ? 'सामग्री' : 'Materials'}:</strong> {rep.materialsUsed}
                    </Text>
                  ) : null}
                </Box>
              ))}
            </Stack>
          )}
        </Stack>
      </BaseCard>
    </Stack>
  );
}
