import { Badge, Box, Flex, HStack, SimpleGrid, Stack, Text } from '@chakra-ui/react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { LuCircleCheck, LuCircleX, LuEye, LuPencil, LuSearch } from 'react-icons/lu';
import { BaseCard } from '@/components/cards/base-card';
import { EmptyState } from '@/components/feedback/empty-state';
import { ErrorState } from '@/components/feedback/error-state';
import { AppModal } from '@/components/feedback/modal';
import { TableSkeleton } from '@/components/feedback/skeletons';
import { appToaster } from '@/components/feedback/toast';
import { SelectField } from '@/components/forms/select-field';
import { TextField } from '@/components/forms/text-field';
import { AppButton } from '@/components/ui/button';
import { isPermissionActiveInAdminMatrix } from '@/features/portals/data/cross-role-mock-db';
import { useLocale } from '@/i18n/I18nContext';
import { QUERY_KEYS } from '@/lib/query-keys';
import { useMocksReady } from '@/mocks/MockProvider';
import { AppApiError } from '@/services/api/errors';
import { useAuthStore } from '@/store';
import { HEADER_GRADIENT_STYLE, JIVNARA_SHADOWS } from '@/theme';
import { PERMISSIONS, USER_ROLES, type AppLocale } from '@/types';
import { hasPermission } from '@/utils/permissions';
import { invalidateWorkforceCaches } from '../query-utils';
import { workforceService } from '../services/workforce.service';
import type { AttendanceMark, AttendanceSheet } from '../types';

export function AttendanceHistoryAndReviewView({
  portalLabel,
  heading,
}: {
  portalLabel: { hi: string; en: string };
  heading?: { hi: string; en: string };
}) {
  const locale = useLocale() as AppLocale;
  const mocksReady = useMocksReady();
  const queryClient = useQueryClient();
  const activeRole = useAuthStore((s) => s.activeRole);

  const canVerify =
    Boolean(activeRole) &&
    hasPermission(activeRole, PERMISSIONS.ATTENDANCE_VERIFY) &&
    isPermissionActiveInAdminMatrix(activeRole!, PERMISSIONS.ATTENDANCE_VERIFY);
  const canEditDraftOrCorrection =
    Boolean(activeRole) &&
    hasPermission(activeRole, PERMISSIONS.ATTENDANCE_MARK) &&
    isPermissionActiveInAdminMatrix(activeRole!, PERMISSIONS.ATTENDANCE_MARK);

  const [search, setSearch] = useState('');
  const [projectId, setProjectId] = useState('ALL');
  const [ward, setWard] = useState('ALL');
  const [mate, setMate] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  const [selectedSheet, setSelectedSheet] = useState<AttendanceSheet | null>(null);
  const [rejectModalSheet, setRejectModalSheet] = useState<AttendanceSheet | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [editingRows, setEditingRows] = useState<Record<string, AttendanceMark>>({});
  const [isEditingSheet, setIsEditingSheet] = useState(false);

  const projectsQuery = useQuery({
    queryKey: QUERY_KEYS.userScoped.workforceProjects(activeRole ?? 'staff'),
    queryFn: () => workforceService.getProjects(),
    enabled: mocksReady,
  });

  const sheetsQuery = useQuery({
    queryKey: QUERY_KEYS.userScoped.workforceAttendance({
      projectId,
      ward,
      mate,
      statusFilter,
      fromDate,
      toDate,
      search,
    }),
    queryFn: () =>
      workforceService.getAttendanceSheets({
        projectId: projectId === 'ALL' ? undefined : projectId,
        ward: ward === 'ALL' ? undefined : ward,
        mate: mate === 'ALL' ? undefined : mate,
        status: statusFilter === 'ALL' ? undefined : statusFilter,
        from: fromDate || undefined,
        to: toDate || undefined,
        q: search.trim() || undefined,
      }),
    enabled: mocksReady,
    refetchOnWindowFocus: true,
    refetchInterval: 20_000,
  });

  const verifyMutation = useMutation({
    mutationFn: (id: string) => workforceService.verifyAttendance(id, 'Verified'),
    onSuccess: (res) => {
      invalidateWorkforceCaches(queryClient);
      setSelectedSheet(res.sheet);
      appToaster.create({
        type: 'success',
        title: locale === 'hi' ? 'उपस्थिति सत्यापित की गई।' : 'Attendance sheet verified.',
      });
    },
    onError: (err) => {
      appToaster.create({
        type: 'error',
        title: err instanceof AppApiError ? err.message : 'Verification failed.',
      });
    },
  });

  const rejectMutation = useMutation({
    mutationFn: () => workforceService.rejectAttendance(rejectModalSheet!.id, rejectReason.trim()),
    onSuccess: (res) => {
      invalidateWorkforceCaches(queryClient);
      setRejectModalSheet(null);
      setRejectReason('');
      setSelectedSheet(res.sheet);
      appToaster.create({
        type: 'info',
        title: locale === 'hi' ? 'उपस्थिति अस्वीकृत कर मेट को भेजी गई।' : 'Attendance rejected with reason.',
      });
    },
    onError: (err) => {
      appToaster.create({
        type: 'error',
        title: err instanceof AppApiError ? err.message : 'Rejection failed.',
      });
    },
  });

  const resubmitMutation = useMutation({
    mutationFn: (mode: 'DRAFT' | 'SUBMITTED') =>
      workforceService.updateAttendanceSheet(selectedSheet!.id, {
        mode,
        rows: selectedSheet!.rows.map((r) => ({
          labourId: r.labourId,
          status: editingRows[r.labourId] ?? r.status,
          remarks: r.remarks,
        })),
      }),
    onSuccess: (res) => {
      invalidateWorkforceCaches(queryClient);
      setSelectedSheet(res.sheet);
      setIsEditingSheet(false);
      appToaster.create({
        type: 'success',
        title: locale === 'hi' ? 'उपस्थिति अद्यतन कर प्रस्तुत की गई।' : 'Attendance updated.',
      });
    },
  });

  const sheets = sheetsQuery.data?.items ?? [];
  const projects = projectsQuery.data?.items ?? [];
  const uniqueWards = Array.from(new Set(sheets.map((s) => s.wardNumber))).sort();
  const uniqueMates = Array.from(new Set(sheets.map((s) => s.mateName))).sort();

  const submittedCount = sheets.filter((s) => s.status === 'SUBMITTED').length;
  const verifiedCount = sheets.filter((s) => s.status === 'VERIFIED').length;
  const rejectedCount = sheets.filter((s) => s.status === 'REJECTED').length;

  function openDetail(sheet: AttendanceSheet) {
    setSelectedSheet(sheet);
    setIsEditingSheet(false);
    const map: Record<string, AttendanceMark> = {};
    for (const r of sheet.rows) {
      map[r.labourId] = r.status;
    }
    setEditingRows(map);
  }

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
        <Flex justifyContent="space-between" alignItems="center" flexWrap="wrap" gap="3">
          <Stack gap="1">
            <Text fontSize="xs" fontWeight="700" color="#0F3D6E">
              {portalLabel[locale]} / {locale === 'hi' ? 'उपस्थिति पंजिका' : 'Attendance Records'}
            </Text>
            <Text as="h1" fontSize={{ base: '1.35rem', md: '1.65rem' }} fontWeight="700" color="#0F3D6E">
              {heading?.[locale] ?? (locale === 'hi' ? 'उपस्थिति इतिहास व सत्यापन' : 'Attendance History & Verification')}
            </Text>
          </Stack>

          {/* Distinct Submitted vs Verified Counters */}
          <HStack gap="2" flexWrap="wrap">
            <Badge bg="#EBF2F9" color="#0F3D6E" px="3" py="1" borderRadius="full">
              {locale === 'hi' ? 'प्रस्तुत (लंबित)' : 'Submitted'}: {submittedCount}
            </Badge>
            <Badge bg="#ECF7EA" color="#138808" px="3" py="1" borderRadius="full">
              {locale === 'hi' ? 'सत्यापित' : 'Verified'}: {verifiedCount}
            </Badge>
            <Badge bg="#FEE2E2" color="#B91C1C" px="3" py="1" borderRadius="full">
              {locale === 'hi' ? 'अस्वीकृत' : 'Rejected'}: {rejectedCount}
            </Badge>
          </HStack>
        </Flex>
      </Box>

      {/* Filters */}
      <BaseCard bg="#FFFFFF" borderColor="#E7EDF3" borderRadius="16px">
        <SimpleGrid columns={{ base: 1, sm: 2, lg: 3 }} gap="3">
          <TextField
            name="att-hist-search"
            label={locale === 'hi' ? 'खोजें' : 'Search'}
            placeholder={locale === 'hi' ? 'मस्टर कोड, परियोजना, मेट...' : 'Sheet code, project, mate...'}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            startElement={<LuSearch size={14} color="#64748B" />}
          />
          <SelectField
            label={locale === 'hi' ? 'परियोजना' : 'Project'}
            value={projectId}
            onChange={(val) => setProjectId(val)}
            options={[
              { value: 'ALL', label: locale === 'hi' ? 'सभी परियोजनाएं' : 'All Projects' },
              ...projects.map((p) => ({ value: p.id, label: `${p.workCode} — ${p.title[locale]}` })),
            ]}
          />
          <SelectField
            label={locale === 'hi' ? 'सत्यापन स्थिति' : 'Verification Status'}
            value={statusFilter}
            onChange={(val) => setStatusFilter(val)}
            options={[
              { value: 'ALL', label: locale === 'hi' ? 'सभी स्थितियाँ' : 'All Statuses' },
              { value: 'DRAFT', label: 'DRAFT' },
              { value: 'SUBMITTED', label: 'SUBMITTED' },
              { value: 'VERIFIED', label: 'VERIFIED' },
              { value: 'REJECTED', label: 'REJECTED' },
            ]}
          />
          <SelectField
            label={locale === 'hi' ? 'वार्ड' : 'Ward'}
            value={ward}
            onChange={(val) => setWard(val)}
            options={[
              { value: 'ALL', label: locale === 'hi' ? 'सभी वार्ड' : 'All Wards' },
              ...uniqueWards.map((w) => ({ value: w, label: `Ward ${w}` })),
            ]}
          />
          {activeRole !== USER_ROLES.MATE ? (
            <SelectField
              label={locale === 'hi' ? 'मेट' : 'Mate'}
              value={mate}
              onChange={(val) => setMate(val)}
              options={[
                { value: 'ALL', label: locale === 'hi' ? 'सभी मेट' : 'All Mates' },
                ...uniqueMates.map((m) => ({ value: m, label: m })),
              ]}
            />
          ) : (
            <TextField
              name="att-from"
              type="date"
              label={locale === 'hi' ? 'दिनांक से' : 'From Date'}
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
            />
          )}
          <TextField
            name="att-to"
            type="date"
            label={locale === 'hi' ? 'दिनांक तक' : 'To Date'}
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
          />
        </SimpleGrid>
      </BaseCard>

      {/* Attendance Sheets Table */}
      <BaseCard bg="#FFFFFF" borderColor="#E7EDF3" borderRadius="16px">
        {sheetsQuery.isLoading && !sheetsQuery.data ? (
          <TableSkeleton rows={5} />
        ) : sheetsQuery.isError ? (
          <ErrorState
            title={locale === 'hi' ? 'उपस्थिति अभिलेख लोड नहीं हुए' : 'Failed to load attendance'}
            description={locale === 'hi' ? 'कृपया पुनः प्रयास करें।' : 'Please try again.'}
            onRetry={() => void sheetsQuery.refetch()}
          />
        ) : sheets.length === 0 ? (
          <EmptyState
            title={locale === 'hi' ? 'कोई उपस्थिति प्रविष्टि नहीं मिली' : 'No attendance records found'}
            description={locale === 'hi' ? 'फ़िल्टर बदलकर पुनः जांचें।' : 'Adjust filters to view records.'}
          />
        ) : (
          <Box overflowX="auto">
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ backgroundColor: '#EBF2F9', color: '#0F3D6E' }}>
                  <th style={{ textAlign: 'left', padding: '12px', fontSize: '0.8rem' }}>{locale === 'hi' ? 'तिथि व कोड' : 'Date & Code'}</th>
                  <th style={{ textAlign: 'left', padding: '12px', fontSize: '0.8rem' }}>{locale === 'hi' ? 'परियोजना / वार्ड' : 'Project & Ward'}</th>
                  <th style={{ textAlign: 'left', padding: '12px', fontSize: '0.8rem' }}>{locale === 'hi' ? 'मेट' : 'Submitted By'}</th>
                  <th style={{ textAlign: 'left', padding: '12px', fontSize: '0.8rem' }}>{locale === 'hi' ? 'उपस्थित / अनुपस्थित / अर्ध' : 'P / A / H'}</th>
                  <th style={{ textAlign: 'left', padding: '12px', fontSize: '0.8rem' }}>{locale === 'hi' ? 'स्थिति' : 'Verification'}</th>
                  <th style={{ textAlign: 'left', padding: '12px', fontSize: '0.8rem' }}>{locale === 'hi' ? 'कार्रवाई' : 'Actions'}</th>
                </tr>
              </thead>
              <tbody>
                {sheets.map((sheet) => (
                  <tr key={sheet.id} style={{ borderBottom: '1px solid #E7EDF3' }}>
                    <td style={{ padding: '12px' }}>
                      <Text fontWeight="700" color="#111827">{sheet.attendanceDate}</Text>
                      <Text fontSize="xs" color="#0F3D6E" fontWeight="600">{sheet.sheetCode}</Text>
                    </td>
                    <td style={{ padding: '12px' }}>
                      <Text fontWeight="600" fontSize="sm" color="#111827">{sheet.projectTitle[locale]}</Text>
                      <Text fontSize="xs" color="#64748B">{sheet.worksiteName[locale]} • Ward {sheet.wardNumber}</Text>
                    </td>
                    <td style={{ padding: '12px', fontSize: '0.875rem' }}>{sheet.mateName}</td>
                    <td style={{ padding: '12px' }}>
                      <HStack gap="1.5">
                        <Badge bg="#ECF7EA" color="#138808">P: {sheet.presentCount}</Badge>
                        <Badge bg="#FEE2E2" color="#B91C1C">A: {sheet.absentCount}</Badge>
                        <Badge bg="#FFF2E6" color="#E65100">H: {sheet.halfDayCount}</Badge>
                        <Text fontSize="xs" color="#64748B">/ {sheet.totalCount}</Text>
                      </HStack>
                    </td>
                    <td style={{ padding: '12px' }}>
                      <Badge
                        bg={
                          sheet.status === 'VERIFIED'
                            ? '#ECF7EA'
                            : sheet.status === 'REJECTED'
                              ? '#FEE2E2'
                              : sheet.status === 'SUBMITTED'
                                ? '#EBF2F9'
                                : '#FFF5EB'
                        }
                        color={
                          sheet.status === 'VERIFIED'
                            ? '#138808'
                            : sheet.status === 'REJECTED'
                              ? '#B91C1C'
                              : sheet.status === 'SUBMITTED'
                                ? '#0F3D6E'
                                : '#E65100'
                        }
                        borderRadius="full"
                        px="2.5"
                      >
                        {sheet.status}
                      </Badge>
                      {sheet.rejectedReason ? (
                        <Text fontSize="xs" color="#B91C1C" mt="1">{sheet.rejectedReason}</Text>
                      ) : null}
                    </td>
                    <td style={{ padding: '12px' }}>
                      <HStack gap="1.5" flexWrap="wrap">
                        <AppButton
                          size="sm"
                          variant="outline"
                          onClick={() => openDetail(sheet)}
                          startIcon={<LuEye size={14} />}
                        >
                          {locale === 'hi' ? 'विवरण' : 'View'}
                        </AppButton>
                        {canVerify && sheet.status === 'SUBMITTED' ? (
                          <>
                            <AppButton
                              size="sm"
                              variant="primary"
                              loading={verifyMutation.isPending}
                              onClick={() => verifyMutation.mutate(sheet.id)}
                              startIcon={<LuCircleCheck size={14} />}
                            >
                              {locale === 'hi' ? 'सत्यापित' : 'Verify'}
                            </AppButton>
                            <AppButton
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                setRejectModalSheet(sheet);
                                setRejectReason('');
                              }}
                              startIcon={<LuCircleX size={14} />}
                            >
                              {locale === 'hi' ? 'अस्वीकार' : 'Reject'}
                            </AppButton>
                          </>
                        ) : null}
                      </HStack>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Box>
        )}
      </BaseCard>

      {/* Sheet Detail + Draft/Rejected Edit Modal */}
      <AppModal
        open={Boolean(selectedSheet)}
        onOpenChange={(open) => {
          if (!open) setSelectedSheet(null);
        }}
        title={selectedSheet ? `${selectedSheet.sheetCode} — ${selectedSheet.attendanceDate}` : ''}
      >
        {selectedSheet ? (
          <Stack gap="4">
            <Box p="3" borderRadius="12px" bg="#EBF2F9" borderWidth="1px" borderColor="#DCE5EE">
              <Text fontWeight="700" color="#0F3D6E">{selectedSheet.projectTitle[locale]}</Text>
              <Text fontSize="xs" color="#111827" mt="1">
                {selectedSheet.worksiteName[locale]} • {locale === 'hi' ? 'मेट' : 'Mate'}: {selectedSheet.mateName} •{' '}
                <strong>{selectedSheet.status}</strong>
              </Text>
              {selectedSheet.rejectedReason ? (
                <Text fontSize="xs" color="#B91C1C" mt="1" fontWeight="700">
                  {locale === 'hi' ? 'अस्वीकृति कारण' : 'Rejection Reason'}: {selectedSheet.rejectedReason}
                </Text>
              ) : null}
            </Box>

            <Stack gap="2">
              {selectedSheet.rows.map((row) => {
                const activeMark = isEditingSheet ? editingRows[row.labourId] ?? row.status : row.status;
                return (
                  <Flex key={row.labourId} justifyContent="space-between" alignItems="center" p="2.5" borderRadius="10px" borderWidth="1px" borderColor="#E7EDF3" gap="2" flexWrap="wrap">
                    <Stack gap="0">
                      <Text fontSize="sm" fontWeight="700" color="#111827">{row.labourName}</Text>
                      <Text fontSize="xs" color="#64748B">{row.labourCode} • {row.category}</Text>
                    </Stack>
                    {isEditingSheet ? (
                      <HStack gap="1">
                        {(['PRESENT', 'ABSENT', 'HALF_DAY'] as const).map((m) => (
                          <AppButton
                            key={m}
                            size="sm"
                            variant={activeMark === m ? 'primary' : 'outline'}
                            onClick={() => setEditingRows((prev) => ({ ...prev, [row.labourId]: m }))}
                          >
                            {m}
                          </AppButton>
                        ))}
                      </HStack>
                    ) : (
                      <Badge
                        bg={
                          activeMark === 'PRESENT'
                            ? '#ECF7EA'
                            : activeMark === 'ABSENT'
                              ? '#FEE2E2'
                              : '#FFF2E6'
                        }
                        color={
                          activeMark === 'PRESENT'
                            ? '#138808'
                            : activeMark === 'ABSENT'
                              ? '#B91C1C'
                              : '#E65100'
                        }
                      >
                        {activeMark}
                      </Badge>
                    )}
                  </Flex>
                );
              })}
            </Stack>

            {canEditDraftOrCorrection && (selectedSheet.status === 'DRAFT' || selectedSheet.status === 'REJECTED') ? (
              <HStack justifyContent="flex-end" gap="2">
                {!isEditingSheet ? (
                  <AppButton
                    size="sm"
                    variant="outline"
                    onClick={() => setIsEditingSheet(true)}
                    startIcon={<LuPencil size={14} />}
                  >
                    {locale === 'hi' ? 'सुधार करें' : 'Edit Corrections'}
                  </AppButton>
                ) : (
                  <AppButton
                    size="sm"
                    variant="primary"
                    loading={resubmitMutation.isPending}
                    onClick={() => resubmitMutation.mutate('SUBMITTED')}
                  >
                    {locale === 'hi' ? 'पुनः प्रस्तुत करें' : 'Resubmit Sheet'}
                  </AppButton>
                )}
              </HStack>
            ) : null}

            {/* Correction History */}
            <Stack gap="1.5" pt="2" borderTopWidth="1px" borderColor="#E7EDF3">
              <Text fontSize="xs" fontWeight="700" color="#64748B">
                {locale === 'hi' ? 'सुधार व सत्यापन इतिहास' : 'Correction & Verification Audit'}
              </Text>
              {selectedSheet.correctionHistory.map((log) => (
                <Text key={log.id} fontSize="xs" color="#111827">
                  • <strong>{log.action}</strong> ({log.actorName}) — {log.summary}
                </Text>
              ))}
            </Stack>
          </Stack>
        ) : null}
      </AppModal>

      {/* Reject Reason Modal */}
      <AppModal
        open={Boolean(rejectModalSheet)}
        onOpenChange={(open) => {
          if (!open) setRejectModalSheet(null);
        }}
        title={locale === 'hi' ? 'उपस्थिति अस्वीकार कारण दर्ज करें' : 'Reject Attendance with Reason'}
      >
        <Stack gap="4">
          <TextField
            name="reject-reason"
            label={locale === 'hi' ? 'अस्वीकृति का अनिवार्य कारण' : 'Mandatory Rejection Reason'}
            placeholder={locale === 'hi' ? 'सुधार हेतु स्पष्ट कारण लिखें...' : 'Specify exact correction required...'}
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            required
          />
          <HStack justifyContent="flex-end" gap="2">
            <AppButton variant="outline" onClick={() => setRejectModalSheet(null)}>
              {locale === 'hi' ? 'रद्द करें' : 'Cancel'}
            </AppButton>
            <AppButton
              variant="primary"
              disabled={rejectReason.trim().length < 3 || rejectMutation.isPending}
              loading={rejectMutation.isPending}
              onClick={() => rejectMutation.mutate()}
            >
              {locale === 'hi' ? 'अस्वीकार की पुष्टि करें' : 'Confirm Reject'}
            </AppButton>
          </HStack>
        </Stack>
      </AppModal>
    </Stack>
  );
}
