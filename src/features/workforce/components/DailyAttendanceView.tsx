import { Badge, Box, Flex, HStack, SimpleGrid, Stack, Text } from '@chakra-ui/react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useMemo, useRef, useState } from 'react';
import { LuCheck, LuCircleCheck, LuEraser, LuSearch, LuSend } from 'react-icons/lu';
import { useNavigate } from 'react-router-dom';
import { BaseCard } from '@/components/cards/base-card';
import { ConfirmDialog } from '@/components/feedback/confirm-dialog';
import { EmptyState } from '@/components/feedback/empty-state';
import { ErrorState } from '@/components/feedback/error-state';
import { TableSkeleton } from '@/components/feedback/skeletons';
import { appToaster } from '@/components/feedback/toast';
import { SelectField } from '@/components/forms/select-field';
import { TextField } from '@/components/forms/text-field';
import { AppButton } from '@/components/ui/button';
import { useLocale } from '@/i18n/I18nContext';
import { QUERY_KEYS } from '@/lib/query-keys';
import { useAuthQueryReady } from '@/hooks/useAuth';
import { AppApiError } from '@/services/api/errors';
import { HEADER_GRADIENT_STYLE, ICON_STROKE_WIDTH, JIVNARA_SHADOWS } from '@/theme';
import type { AppLocale } from '@/types';
import { getTodayIstIso, invalidateWorkforceCaches } from '../query-utils';
import { workforceService } from '../services/workforce.service';
import type { AttendanceMark } from '../types';

export function DailyAttendanceView() {
  const locale = useLocale() as AppLocale;
  const navigate = useNavigate();
  const { isProtectedReady } = useAuthQueryReady();
  const queryClient = useQueryClient();

  const todayIst = useMemo(() => getTodayIstIso(), []);
  const [selectedProjectId, setSelectedProjectId] = useState<string>('');
  const [worksiteOverride, setWorksiteOverride] = useState('');
  const [attendanceDate, setAttendanceDate] = useState<string>(todayIst);
  const [search, setSearch] = useState('');
  const [marksByLabour, setMarksByLabour] = useState<Record<string, AttendanceMark | undefined>>({});
  const [remarksByLabour, setRemarksByLabour] = useState<Record<string, string>>({});
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const idempotencyRef = useRef<string>(crypto.randomUUID());

  const projectsQuery = useQuery({
    queryKey: QUERY_KEYS.userScoped.workforceProjects('mate-attendance'),
    queryFn: () => workforceService.getProjects(),
    enabled: isProtectedReady,
  });

  const projects = (projectsQuery.data?.items ?? []).filter((p) => p.status !== 'COMPLETED');
  const activeProjectId = selectedProjectId || projects[0]?.id || '';
  const activeProject = projects.find((p) => p.id === activeProjectId);

  const laboursQuery = useQuery({
    queryKey: QUERY_KEYS.userScoped.workforceLabours({
      projectId: activeProjectId || 'none',
      status: 'ACTIVE',
    }),
    queryFn: () => workforceService.getLabours({ projectId: activeProjectId, status: 'ACTIVE' }),
    enabled: isProtectedReady && Boolean(activeProjectId),
  });

  const assignedLabours = laboursQuery.data?.items ?? [];
  const filteredLabours = assignedLabours.filter((l) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return `${l.labourCode} ${l.fullName} ${l.jobCardNumber}`.toLowerCase().includes(q);
  });

  // Compute live summary WITHOUT auto-marking unselected labourers as present
  const markedRows = assignedLabours.filter((l) => Boolean(marksByLabour[l.id]));
  const presentCount = markedRows.filter((l) => marksByLabour[l.id] === 'PRESENT').length;
  const absentCount = markedRows.filter((l) => marksByLabour[l.id] === 'ABSENT').length;
  const halfDayCount = markedRows.filter((l) => marksByLabour[l.id] === 'HALF_DAY').length;
  const unmarkedCount = assignedLabours.length - markedRows.length;

  const submitMutation = useMutation({
    mutationFn: (mode: 'DRAFT' | 'SUBMITTED') =>
      workforceService.submitAttendance(
        {
          projectId: activeProjectId,
          worksiteName: worksiteOverride.trim() || activeProject?.worksiteName[locale],
          attendanceDate,
          mode,
          rows: markedRows.map((l) => ({
            labourId: l.id,
            status: marksByLabour[l.id]!,
            remarks: remarksByLabour[l.id] ?? '',
          })),
        },
        idempotencyRef.current,
      ),
    onSuccess: (res, mode) => {
      idempotencyRef.current = crypto.randomUUID();
      invalidateWorkforceCaches(queryClient);
      setConfirmOpen(false);
      setSubmitError(null);
      appToaster.create({
        type: 'success',
        title:
          mode === 'DRAFT'
            ? locale === 'hi'
              ? `ड्राफ्ट सहेजा गया (${res.sheet.sheetCode})`
              : `Draft saved (${res.sheet.sheetCode})`
            : locale === 'hi'
              ? `उपस्थिति सफलतापूर्वक प्रस्तुत (${res.sheet.sheetCode})`
              : `Attendance submitted (${res.sheet.sheetCode})`,
      });
      navigate('/mate/attendance/history');
    },
    onError: (err) => {
      setConfirmOpen(false);
      const msg =
        err instanceof AppApiError
          ? err.message
          : locale === 'hi'
            ? 'उपस्थिति सहेजने में त्रुटि हुई।'
            : 'Failed to submit attendance.';
      setSubmitError(msg);
      appToaster.create({ type: 'error', title: msg });
    },
  });

  const handleMarkAllPresent = () => {
    const next: Record<string, AttendanceMark | undefined> = { ...marksByLabour };
    for (const l of assignedLabours) {
      next[l.id] = 'PRESENT';
    }
    setMarksByLabour(next);
    setSubmitError(null);
  };

  const handleClearSelections = () => {
    setMarksByLabour({});
    setRemarksByLabour({});
    setSubmitError(null);
  };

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
            {locale === 'hi' ? 'मेट पोर्टल / दैनिक उपस्थिति' : 'Mate Portal / Daily Attendance'}
          </Text>
          <Text as="h1" fontSize={{ base: '1.35rem', md: '1.65rem' }} fontWeight="700" color="#0F3D6E">
            {locale === 'hi' ? 'दैनिक श्रमिक उपस्थिति दर्ज करें' : 'Mark Daily Labour Attendance'}
          </Text>
          <Text fontSize="sm" color="#111827">
            {locale === 'hi'
              ? 'परियोजना व तिथि चुनें, प्रत्येक श्रमिक की उपस्थिति स्पष्ट रूप से चिह्नित करें और GRS सत्यापन हेतु भेजें।'
              : 'Select project & IST date, explicitly mark every labourer, and submit for GRS review.'}
          </Text>
        </Stack>
      </Box>

      {/* STEP 1 & STEP 2: Project, Worksite & Date Selection */}
      <BaseCard bg="#FFFFFF" borderColor="#E7EDF3" borderRadius="16px">
        <SimpleGrid columns={{ base: 1, md: 3 }} gap="3.5">
          <SelectField
            label={locale === 'hi' ? 'चरण 1: आवंटित परियोजना' : 'Step 1: Assigned Project'}
            value={activeProjectId}
            onChange={(val) => {
              setSelectedProjectId(val);
              setMarksByLabour({});
              setRemarksByLabour({});
              setSubmitError(null);
              idempotencyRef.current = crypto.randomUUID();
            }}
            options={projects.map((p) => ({
              value: p.id,
              label: `${p.workCode} — ${p.title[locale]}`,
            }))}
          />
          <TextField
            name="worksite-name"
            label={locale === 'hi' ? 'चरण 2: कार्यस्थल' : 'Step 2: Worksite'}
            value={worksiteOverride || activeProject?.worksiteName[locale] || ''}
            onChange={(e) => setWorksiteOverride(e.target.value)}
          />
          <TextField
            name="attendance-date"
            type="date"
            label={locale === 'hi' ? 'उपस्थिति तिथि (IST)' : 'Attendance Date (IST)'}
            value={attendanceDate}
            onChange={(e) => {
              setAttendanceDate(e.target.value);
              setSubmitError(null);
            }}
          />
        </SimpleGrid>
      </BaseCard>

      {/* Live Attendance Summary Bar */}
      <BaseCard bg="#EBF2F9" borderColor="#DCE5EE" borderRadius="16px">
        <Flex justifyContent="space-between" alignItems="center" flexWrap="wrap" gap="3">
          <HStack gap="4" flexWrap="wrap">
            <Text fontWeight="700" color="#0F3D6E">
              {locale === 'hi' ? 'कुल श्रमिक' : 'Total Labourers'}: {assignedLabours.length}
            </Text>
            <Badge bg="#ECF7EA" color="#138808" px="3" py="1" borderRadius="full" fontSize="xs" fontWeight="700">
              {locale === 'hi' ? 'उपस्थित' : 'Present'}: {presentCount}
            </Badge>
            <Badge bg="#FEE2E2" color="#B91C1C" px="3" py="1" borderRadius="full" fontSize="xs" fontWeight="700">
              {locale === 'hi' ? 'अनुपस्थित' : 'Absent'}: {absentCount}
            </Badge>
            <Badge bg="#FFF2E6" color="#E65100" px="3" py="1" borderRadius="full" fontSize="xs" fontWeight="700">
              {locale === 'hi' ? 'अर्ध-दिवस' : 'Half Day'}: {halfDayCount}
            </Badge>
            {unmarkedCount > 0 ? (
              <Badge bg="#FFFFFF" color="#64748B" px="3" py="1" borderRadius="full" fontSize="xs">
                {locale === 'hi' ? 'अचिह्नित' : 'Unmarked'}: {unmarkedCount}
              </Badge>
            ) : null}
          </HStack>

          <HStack gap="2" flexWrap="wrap">
            <AppButton
              size="sm"
              variant="outline"
              onClick={handleMarkAllPresent}
              startIcon={<LuCheck size={14} strokeWidth={ICON_STROKE_WIDTH} />}
            >
              {locale === 'hi' ? 'सभी को उपस्थित करें' : 'Mark All Present'}
            </AppButton>
            <AppButton
              size="sm"
              variant="ghost"
              onClick={handleClearSelections}
              startIcon={<LuEraser size={14} strokeWidth={ICON_STROKE_WIDTH} />}
            >
              {locale === 'hi' ? 'चयन साफ़ करें' : 'Clear Unsaved'}
            </AppButton>
          </HStack>
        </Flex>
      </BaseCard>

      {submitError ? (
        <Box p="3.5" borderRadius="12px" bg="#FEE2E2" borderWidth="1px" borderColor="#FCA5A5" color="#B91C1C" fontSize="sm">
          {submitError}
        </Box>
      ) : null}

      {/* STEP 3 & STEP 4: Attendance Table */}
      <BaseCard bg="#FFFFFF" borderColor="#E7EDF3" borderRadius="16px">
        <Stack gap="4">
          <Flex justifyContent="space-between" alignItems="center" flexWrap="wrap" gap="3">
            <Text fontWeight="700" color="#0F3D6E">
              {locale === 'hi' ? 'चरण 3 व 4: श्रमिक उपस्थिति तालिका' : 'Step 3 & 4: Project Labourers Roster'}
            </Text>
            <Box w={{ base: 'full', sm: '260px' }}>
              <TextField
                name="att-search"
                placeholder={locale === 'hi' ? 'श्रमिक खोजें...' : 'Search labourer...'}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                startElement={<LuSearch size={14} color="#64748B" />}
              />
            </Box>
          </Flex>

          {laboursQuery.isLoading ? (
            <TableSkeleton rows={4} />
          ) : laboursQuery.isError ? (
            <ErrorState
              title={locale === 'hi' ? 'श्रमिक लोड नहीं हुए' : 'Failed to load labourers'}
              description={locale === 'hi' ? 'पुनः प्रयास करें।' : 'Please retry.'}
              onRetry={() => void laboursQuery.refetch()}
            />
          ) : filteredLabours.length === 0 ? (
            <EmptyState
              title={locale === 'hi' ? 'इस परियोजना में कोई सक्रिय श्रमिक नहीं' : 'No active labourers on this project'}
              description={
                locale === 'hi'
                  ? 'पहले श्रमिक प्रबंधन से इस परियोजना हेतु श्रमिक जोड़ें।'
                  : 'Register active labourers to this project first.'
              }
            />
          ) : (
            <Box overflowX="auto">
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ backgroundColor: '#EBF2F9', color: '#0F3D6E' }}>
                    <th style={{ textAlign: 'left', padding: '12px', fontSize: '0.8125rem' }}>#</th>
                    <th style={{ textAlign: 'left', padding: '12px', fontSize: '0.8125rem' }}>{locale === 'hi' ? 'श्रमिक आईडी' : 'Labour ID'}</th>
                    <th style={{ textAlign: 'left', padding: '12px', fontSize: '0.8125rem' }}>{locale === 'hi' ? 'श्रमिक नाम' : 'Labour Name'}</th>
                    <th style={{ textAlign: 'left', padding: '12px', fontSize: '0.8125rem' }}>{locale === 'hi' ? 'श्रेणी' : 'Category'}</th>
                    <th style={{ textAlign: 'left', padding: '12px', fontSize: '0.8125rem' }}>{locale === 'hi' ? 'उपस्थिति स्थिति' : 'Attendance Status'}</th>
                    <th style={{ textAlign: 'left', padding: '12px', fontSize: '0.8125rem' }}>{locale === 'hi' ? 'टिप्पणी' : 'Remarks'}</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredLabours.map((labour, index) => {
                    const current = marksByLabour[labour.id];
                    return (
                      <tr key={labour.id} style={{ borderBottom: '1px solid #E7EDF3' }}>
                        <td style={{ padding: '12px', fontSize: '0.875rem', fontWeight: 600 }}>{index + 1}</td>
                        <td style={{ padding: '12px', fontSize: '0.8125rem', color: '#0F3D6E', fontWeight: 700 }}>{labour.labourCode}</td>
                        <td style={{ padding: '12px' }}>
                          <Text fontWeight="700" color="#111827">{labour.fullName}</Text>
                        </td>
                        <td style={{ padding: '12px', fontSize: '0.8125rem', color: '#64748B' }}>{labour.category}</td>
                        <td style={{ padding: '12px' }}>
                          <HStack gap="1.5" flexWrap="wrap">
                            {(
                              [
                                { val: 'PRESENT' as const, hi: 'उपस्थित', en: 'Present', bg: '#138808' },
                                { val: 'ABSENT' as const, hi: 'अनुपस्थित', en: 'Absent', bg: '#B91C1C' },
                                { val: 'HALF_DAY' as const, hi: 'अर्ध-दिवस', en: 'Half Day', bg: '#E65100' },
                              ] as const
                            ).map((opt) => {
                              const active = current === opt.val;
                              return (
                                <button
                                  key={opt.val}
                                  type="button"
                                  data-testid={`mark-${labour.labourCode}-${opt.val}`}
                                  onClick={() =>
                                    setMarksByLabour((prev) => ({ ...prev, [labour.id]: opt.val }))
                                  }
                                  style={{
                                    padding: '6px 12px',
                                    borderRadius: '9999px',
                                    fontSize: '0.78rem',
                                    fontWeight: 700,
                                    border: `1.5px solid ${active ? opt.bg : '#DCE5EE'}`,
                                    backgroundColor: active ? opt.bg : '#FFFFFF',
                                    color: active ? '#FFFFFF' : '#111827',
                                    cursor: 'pointer',
                                  }}
                                >
                                  {opt[locale]}
                                </button>
                              );
                            })}
                          </HStack>
                        </td>
                        <td style={{ padding: '12px', minWidth: '170px' }}>
                          <TextField
                            name={`rem-${labour.id}`}
                            placeholder={locale === 'hi' ? 'वैकल्पिक टिप्पणी' : 'Optional remark'}
                            value={remarksByLabour[labour.id] ?? ''}
                            onChange={(e) =>
                              setRemarksByLabour((prev) => ({ ...prev, [labour.id]: e.target.value }))
                            }
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </Box>
          )}

          {/* Bottom Actions */}
          <Flex justifyContent="flex-end" gap="3" flexWrap="wrap" pt="2">
            <AppButton
              variant="outline"
              disabled={markedRows.length === 0 || submitMutation.isPending}
              loading={submitMutation.isPending}
              onClick={() => submitMutation.mutate('DRAFT')}
            >
              {locale === 'hi' ? 'ड्राफ्ट सहेजें' : 'Save Draft'}
            </AppButton>
            <AppButton
              variant="primary"
              disabled={
                assignedLabours.length === 0 ||
                unmarkedCount > 0 ||
                attendanceDate > todayIst ||
                submitMutation.isPending
              }
              loading={submitMutation.isPending}
              startIcon={<LuSend size={15} strokeWidth={ICON_STROKE_WIDTH} />}
              onClick={() => {
                if (attendanceDate > todayIst) {
                  setSubmitError(
                    locale === 'hi'
                      ? 'भविष्य की तिथि की उपस्थिति मान्य नहीं है।'
                      : 'Future attendance date is not allowed.',
                  );
                  return;
                }
                setConfirmOpen(true);
              }}
            >
              <LuCircleCheck size={15} style={{ display: 'none' }} />
              {locale === 'hi' ? 'उपस्थिति जमा करें' : 'Submit Attendance'}
            </AppButton>
          </Flex>
        </Stack>
      </BaseCard>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title={locale === 'hi' ? 'उपस्थिति जमा करने की पुष्टि करें' : 'Confirm Attendance Submission'}
        description={
          locale === 'hi'
            ? `तिथि: ${attendanceDate} | कुल: ${assignedLabours.length} | उपस्थित: ${presentCount}, अनुपस्थित: ${absentCount}, अर्ध-दिवस: ${halfDayCount}`
            : `Date: ${attendanceDate} | Total: ${assignedLabours.length} | Present: ${presentCount}, Absent: ${absentCount}, Half Day: ${halfDayCount}`
        }
        confirmLabel={locale === 'hi' ? 'पुष्टि कर जमा करें' : 'Confirm & Submit'}
        cancelLabel={locale === 'hi' ? 'रद्द करें' : 'Cancel'}
        onConfirm={() => submitMutation.mutate('SUBMITTED')}
      />
    </Stack>
  );
}
