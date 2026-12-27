import { Badge, Box, Flex, HStack, SimpleGrid, Stack, Text } from '@chakra-ui/react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { LuEye, LuPencil, LuPlus, LuSearch, LuUserCheck } from 'react-icons/lu';
import { BaseCard } from '@/components/cards/base-card';
import { EmptyState } from '@/components/feedback/empty-state';
import { ErrorState } from '@/components/feedback/error-state';
import { AppModal } from '@/components/feedback/modal';
import { TableSkeleton } from '@/components/feedback/skeletons';
import { appToaster } from '@/components/feedback/toast';
import { SelectField } from '@/components/forms/select-field';
import { TextField } from '@/components/forms/text-field';
import { AppButton } from '@/components/ui/button';
import { AppApiError } from '@/services/api/errors';
import { useLocale } from '@/i18n/I18nContext';
import { QUERY_KEYS } from '@/lib/query-keys';
import { useAuthQueryReady } from '@/hooks/useAuth';
import { HEADER_GRADIENT_STYLE, ICON_STROKE_WIDTH, JIVNARA_SHADOWS } from '@/theme';
import { PERMISSIONS, type AppLocale } from '@/types';
import { hasPermission } from '@/utils/permissions';
import { getTodayIstIso, invalidateWorkforceCaches } from '../query-utils';
import { workforceService } from '../services/workforce.service';
import type { LabourCategory, LabourRecord, LabourStatus } from '../types';

export function LabourManagementView({ portalLabel }: { portalLabel: { hi: string; en: string } }) {
  const locale = useLocale() as AppLocale;
  const { isProtectedReady, activeRole } = useAuthQueryReady();
  const queryClient = useQueryClient();
  const canManageLabours = hasPermission(activeRole, PERMISSIONS.LABOUR_MANAGE);

  const [search, setSearch] = useState('');
  const [projectId, setProjectId] = useState('ALL');
  const [ward, setWard] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const [createOpen, setCreateOpen] = useState(false);
  const [editingLabour, setEditingLabour] = useState<LabourRecord | null>(null);
  const [selectedLabourId, setSelectedLabourId] = useState<string | null>(null);

  // Add/Edit form state
  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [villageName, setVillageName] = useState('Umarwada');
  const [wardNumber, setWardNumber] = useState('09');
  const [address, setAddress] = useState('');
  const [jobCardNumber, setJobCardNumber] = useState('');
  const [category, setCategory] = useState<LabourCategory>('UNSKILLED');
  const [formProjectId, setFormProjectId] = useState('');
  const [worksiteName, setWorksiteName] = useState('');
  const [joiningDate, setJoiningDate] = useState(getTodayIstIso());
  const [formError, setFormError] = useState<string | null>(null);

  const projectsQuery = useQuery({
    queryKey: QUERY_KEYS.userScoped.workforceProjects(activeRole ?? 'staff'),
    queryFn: () => workforceService.getProjects(),
    enabled: isProtectedReady,
  });

  const laboursQuery = useQuery({
    queryKey: QUERY_KEYS.userScoped.workforceLabours({ projectId, ward, statusFilter, search }),
    queryFn: () =>
      workforceService.getLabours({
        projectId: projectId === 'ALL' ? undefined : projectId,
        ward: ward === 'ALL' ? undefined : ward,
        status: statusFilter === 'ALL' ? undefined : statusFilter,
        q: search.trim() || undefined,
      }),
    enabled: isProtectedReady,
    refetchOnWindowFocus: false,
  });

  const detailQuery = useQuery({
    queryKey: QUERY_KEYS.userScoped.workforceLabourDetail(selectedLabourId ?? 'none'),
    queryFn: () => workforceService.getLabourDetail(selectedLabourId!),
    enabled: isProtectedReady && Boolean(selectedLabourId),
  });

  const createMutation = useMutation({
    mutationFn: () =>
      workforceService.createLabour({
        fullName,
        mobile,
        villageName,
        wardNumber,
        address,
        jobCardNumber,
        category,
        projectId: effectiveFormProjectId,
        worksiteName,
        joiningDate,
      }),
    onSuccess: (res) => {
      invalidateWorkforceCaches(queryClient);
      setCreateOpen(false);
      resetForm();
      appToaster.create({
        type: 'success',
        title:
          locale === 'hi'
            ? `श्रमिक पंजीकृत: ${res.labour.labourCode}`
            : `Labour registered: ${res.labour.labourCode}`,
      });
    },
    onError: (err) => {
      setFormError(
        err instanceof AppApiError
          ? err.message
          : locale === 'hi'
            ? 'पंजीकरण विफल रहा। कृपया विवरण जांचें।'
            : 'Registration failed. Please verify inputs.',
      );
    },
  });

  const updateMutation = useMutation({
    mutationFn: () =>
      workforceService.updateLabour(editingLabour!.id, {
        fullName,
        wardNumber,
        address,
        category,
        projectId: formProjectId,
        status: editingLabour!.status,
      }),
    onSuccess: () => {
      invalidateWorkforceCaches(queryClient);
      setEditingLabour(null);
      resetForm();
      appToaster.create({
        type: 'success',
        title: locale === 'hi' ? 'श्रमिक विवरण अपडेट किया गया।' : 'Labour record updated.',
      });
    },
  });

  const statusToggleMutation = useMutation({
    mutationFn: ({ id, nextStatus }: { id: string; nextStatus: LabourStatus }) =>
      workforceService.updateLabour(id, { status: nextStatus }),
    onSuccess: () => {
      invalidateWorkforceCaches(queryClient);
      appToaster.create({
        type: 'success',
        title: locale === 'hi' ? 'स्थिति अपडेट की गई।' : 'Status updated.',
      });
    },
  });

  const projects = projectsQuery.data?.items ?? [];
  const effectiveFormProjectId = formProjectId || projects[0]?.id || '';
  const labours = laboursQuery.data?.items ?? [];

  function resetForm() {
    setFullName('');
    setMobile('');
    setVillageName('Umarwada');
    setWardNumber(projects[0]?.wardNumber ?? '09');
    setAddress('');
    setJobCardNumber('');
    setCategory('UNSKILLED');
    setFormProjectId(projects[0]?.id ?? '');
    setWorksiteName(projects[0]?.worksiteName[locale] ?? '');
    setJoiningDate(getTodayIstIso());
    setFormError(null);
  }

  function openCreateModal() {
    resetForm();
    setFormProjectId(projects[0]?.id ?? '');
    setWorksiteName(projects[0]?.worksiteName[locale] ?? '');
    setWardNumber(projects[0]?.wardNumber ?? '09');
    setCreateOpen(true);
  }

  function openEditModal(item: LabourRecord) {
    setEditingLabour(item);
    setFullName(item.fullName);
    setWardNumber(item.wardNumber);
    setAddress(item.address);
    setCategory(item.category);
    setFormProjectId(item.projectId);
    setFormError(null);
  }

  const uniqueWards = Array.from(new Set(labours.map((l) => l.wardNumber))).sort();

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
              {portalLabel[locale]} / {locale === 'hi' ? 'श्रमिक प्रबंधन' : 'Labour Management'}
            </Text>
            <Text as="h1" fontSize={{ base: '1.35rem', md: '1.65rem' }} fontWeight="700" color="#0F3D6E">
              {locale === 'hi' ? 'श्रमिक पंजीकरण व रोस्टर' : 'Labour Registration & Roster'}
            </Text>
          </Stack>

          {canManageLabours ? (
            <AppButton
              variant="primary"
              size="md"
              onClick={openCreateModal}
              startIcon={<LuPlus size={16} strokeWidth={ICON_STROKE_WIDTH} />}
            >
              {locale === 'hi' ? 'नया श्रमिक जोड़ें' : 'Add Labourer'}
            </AppButton>
          ) : null}
        </Flex>
      </Box>

      {/* Filters */}
      <BaseCard bg="#FFFFFF" borderColor="#E7EDF3" borderRadius="16px">
        <SimpleGrid columns={{ base: 1, sm: 2, lg: 4 }} gap="3">
          <TextField
            name="labour-search"
            label={locale === 'hi' ? 'खोजें' : 'Search'}
            placeholder={locale === 'hi' ? 'नाम, कोड, जॉब कार्ड...' : 'Name, code, job card...'}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            startElement={<LuSearch size={15} color="#64748B" />}
          />
          <SelectField
            label={locale === 'hi' ? 'परियोजना' : 'Project'}
            value={projectId}
            onChange={(val) => setProjectId(val)}
            options={[
              { value: 'ALL', label: locale === 'hi' ? 'सभी कार्य' : 'All Projects' },
              ...projects.map((p) => ({ value: p.id, label: `${p.workCode} — ${p.title[locale]}` })),
            ]}
          />
          <SelectField
            label={locale === 'hi' ? 'वार्ड' : 'Ward'}
            value={ward}
            onChange={(val) => setWard(val)}
            options={[
              { value: 'ALL', label: locale === 'hi' ? 'सभी वार्ड' : 'All Wards' },
              ...uniqueWards.map((w) => ({ value: w, label: `${locale === 'hi' ? 'वार्ड' : 'Ward'} ${w}` })),
            ]}
          />
          <SelectField
            label={locale === 'hi' ? 'स्थिति' : 'Status'}
            value={statusFilter}
            onChange={(val) => setStatusFilter(val)}
            options={[
              { value: 'ALL', label: locale === 'hi' ? 'सभी' : 'All' },
              { value: 'ACTIVE', label: locale === 'hi' ? 'सक्रिय' : 'Active' },
              { value: 'INACTIVE', label: locale === 'hi' ? 'निष्क्रिय' : 'Inactive' },
            ]}
          />
        </SimpleGrid>
      </BaseCard>

      {/* Roster Table */}
      <BaseCard bg="#FFFFFF" borderColor="#E7EDF3" borderRadius="16px">
        {laboursQuery.isLoading && !laboursQuery.data ? (
          <TableSkeleton rows={5} />
        ) : laboursQuery.isError ? (
          <ErrorState
            title={locale === 'hi' ? 'श्रमिक सूची लोड नहीं हुई' : 'Unable to load labourers'}
            description={locale === 'hi' ? 'कृपया पुनः प्रयास करें।' : 'Please try again.'}
            onRetry={() => void laboursQuery.refetch()}
          />
        ) : labours.length === 0 ? (
          <EmptyState
            title={locale === 'hi' ? 'कोई श्रमिक नहीं मिला' : 'No labourers found'}
            description={
              locale === 'hi'
                ? 'फ़िल्टर बदलें या नया श्रमिक पंजीकृत करें।'
                : 'Adjust filters or register a new labourer.'
            }
          />
        ) : (
          <Box overflowX="auto">
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ backgroundColor: '#EBF2F9', color: '#0F3D6E' }}>
                  <th style={{ textAlign: 'left', padding: '12px', fontSize: '0.8125rem' }}>{locale === 'hi' ? 'श्रमिक आईडी व नाम' : 'Labour ID & Name'}</th>
                  <th style={{ textAlign: 'left', padding: '12px', fontSize: '0.8125rem' }}>{locale === 'hi' ? 'परियोजना / कार्यस्थल' : 'Project & Worksite'}</th>
                  <th style={{ textAlign: 'left', padding: '12px', fontSize: '0.8125rem' }}>{locale === 'hi' ? 'वार्ड / श्रेणी' : 'Ward / Category'}</th>
                  <th style={{ textAlign: 'left', padding: '12px', fontSize: '0.8125rem' }}>{locale === 'hi' ? 'स्थिति' : 'Status'}</th>
                  <th style={{ textAlign: 'left', padding: '12px', fontSize: '0.8125rem' }}>{locale === 'hi' ? 'कार्रवाई' : 'Actions'}</th>
                </tr>
              </thead>
              <tbody>
                {labours.map((item) => (
                  <tr key={item.id} style={{ borderBottom: '1px solid #E7EDF3' }}>
                    <td style={{ padding: '12px' }}>
                      <Text fontWeight="700" color="#111827">{item.fullName}</Text>
                      <Text fontSize="xs" color="#0F3D6E" fontWeight="600">{item.labourCode}</Text>
                      <Text fontSize="xs" color="#64748B">
                        {item.jobCardNumber || '—'} • {item.mobile || item.maskedMobile}
                      </Text>
                    </td>
                    <td style={{ padding: '12px' }}>
                      <Text fontSize="sm" fontWeight="600" color="#111827">{item.projectTitle[locale]}</Text>
                      <Text fontSize="xs" color="#64748B">{item.worksiteName[locale]}</Text>
                    </td>
                    <td style={{ padding: '12px' }}>
                      <Badge bg="#EBF2F9" color="#0F3D6E" borderRadius="full" px="2">
                        {locale === 'hi' ? `वार्ड ${item.wardNumber}` : `Ward ${item.wardNumber}`}
                      </Badge>
                      <Text fontSize="xs" color="#64748B" mt="1">{item.category}</Text>
                    </td>
                    <td style={{ padding: '12px' }}>
                      <Badge
                        bg={item.status === 'ACTIVE' ? '#ECF7EA' : '#FEE2E2'}
                        color={item.status === 'ACTIVE' ? '#138808' : '#B91C1C'}
                        borderRadius="full"
                        px="2.5"
                      >
                        {item.status}
                      </Badge>
                    </td>
                    <td style={{ padding: '12px' }}>
                      <HStack gap="2" flexWrap="wrap">
                        <AppButton
                          size="sm"
                          variant="outline"
                          onClick={() => setSelectedLabourId(item.id)}
                          startIcon={<LuEye size={14} />}
                        >
                          {locale === 'hi' ? 'विवरण' : 'Details'}
                        </AppButton>
                        {canManageLabours ? (
                          <>
                            <AppButton
                              size="sm"
                              variant="ghost"
                              onClick={() => openEditModal(item)}
                              startIcon={<LuPencil size={14} />}
                            >
                              {locale === 'hi' ? 'संपादित' : 'Edit'}
                            </AppButton>
                            <AppButton
                              size="sm"
                              variant="ghost"
                              onClick={() =>
                                statusToggleMutation.mutate({
                                  id: item.id,
                                  nextStatus: item.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE',
                                })
                              }
                            >
                              {item.status === 'ACTIVE'
                                ? locale === 'hi'
                                  ? 'निष्क्रिय'
                                  : 'Deactivate'
                                : locale === 'hi'
                                  ? 'सक्रिय'
                                  : 'Activate'}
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

      {/* Create / Edit Labour Modal */}
      <AppModal
        open={createOpen || Boolean(editingLabour)}
        onOpenChange={(open) => {
          if (!open) {
            setCreateOpen(false);
            setEditingLabour(null);
            setFormError(null);
          }
        }}
        title={
          editingLabour
            ? locale === 'hi'
              ? `श्रमिक संपादित करें (${editingLabour.labourCode})`
              : `Edit Labourer (${editingLabour.labourCode})`
            : locale === 'hi'
              ? 'नया श्रमिक पंजीकृत करें'
              : 'Register New Labourer'
        }
      >
        <Stack gap="3.5">
          {formError ? (
            <Box p="3" borderRadius="10px" bg="#FEE2E2" color="#B91C1C" fontSize="sm">
              {formError}
            </Box>
          ) : null}

          <TextField
            name="labour-fullname"
            label={locale === 'hi' ? 'पूरा नाम' : 'Full Name'}
            placeholder={locale === 'hi' ? 'श्रमिक का पूरा नाम' : 'Enter full name'}
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
          />

          <SimpleGrid columns={{ base: 1, sm: 2 }} gap="3">
            <SelectField
              label={locale === 'hi' ? 'आवंटित कार्य' : 'Assigned Project'}
              value={effectiveFormProjectId}
              onChange={(val) => {
                setFormProjectId(val);
                const found = projects.find((p) => p.id === val);
                if (found) {
                  setWardNumber(found.wardNumber);
                  setWorksiteName(found.worksiteName[locale]);
                }
              }}
              options={projects.map((p) => ({
                value: p.id,
                label: `${p.workCode} — ${p.title[locale]}`,
              }))}
            />
            <SelectField
              label={locale === 'hi' ? 'श्रेणी' : 'Labour Category'}
              value={category}
              onChange={(val) => setCategory(val as LabourCategory)}
              options={[
                { value: 'UNSKILLED', label: locale === 'hi' ? 'अकुशल श्रमिक' : 'Unskilled' },
                { value: 'SEMI_SKILLED', label: locale === 'hi' ? 'अर्ध-कुशल' : 'Semi-Skilled' },
                { value: 'SKILLED', label: locale === 'hi' ? 'कुशल' : 'Skilled' },
                { value: 'MASON', label: locale === 'hi' ? 'राजमिस्त्री' : 'Mason' },
                { value: 'HELPER', label: locale === 'hi' ? 'सहायक' : 'Helper' },
              ]}
            />
          </SimpleGrid>

          {!editingLabour ? (
            <SimpleGrid columns={{ base: 1, sm: 2 }} gap="3">
              <TextField
                name="labour-mobile"
                label={locale === 'hi' ? 'मोबाइल नंबर (वैकल्पिक)' : 'Mobile Number (Optional)'}
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                placeholder="98xxxxxxxx"
              />
              <TextField
                name="labour-jobcard"
                label={locale === 'hi' ? 'जॉब कार्ड क्रमांक' : 'Job Card Number'}
                value={jobCardNumber}
                onChange={(e) => setJobCardNumber(e.target.value)}
                placeholder="MP-21-004-009-..."
              />
            </SimpleGrid>
          ) : null}

          <SimpleGrid columns={{ base: 1, sm: 2 }} gap="3">
            <TextField
              name="labour-ward"
              label={locale === 'hi' ? 'वार्ड' : 'Ward'}
              value={wardNumber}
              onChange={(e) => setWardNumber(e.target.value)}
              required
            />
            {!editingLabour ? (
              <TextField
                name="labour-joining"
                type="date"
                label={locale === 'hi' ? 'शामिल होने की तिथि' : 'Joining Date'}
                value={joiningDate}
                onChange={(e) => setJoiningDate(e.target.value)}
              />
            ) : null}
          </SimpleGrid>

          <TextField
            name="labour-address"
            label={locale === 'hi' ? 'पता' : 'Address'}
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder={locale === 'hi' ? 'टोला / मोहल्ला' : 'Locality / Mohalla'}
          />

          <HStack justifyContent="flex-end" gap="2.5" pt="2">
            <AppButton
              variant="outline"
              onClick={() => {
                setCreateOpen(false);
                setEditingLabour(null);
              }}
            >
              {locale === 'hi' ? 'रद्द करें' : 'Cancel'}
            </AppButton>
            <AppButton
              variant="primary"
              loading={createMutation.isPending || updateMutation.isPending}
              onClick={() => {
                if (fullName.trim().length < 2) {
                  setFormError(locale === 'hi' ? 'कृपया सही नाम दर्ज करें।' : 'Enter a valid name.');
                  return;
                }
                if (editingLabour) {
                  updateMutation.mutate();
                } else {
                  createMutation.mutate();
                }
              }}
            >
              {editingLabour
                ? locale === 'hi'
                  ? 'बदलाव सहेजें'
                  : 'Save Changes'
                : locale === 'hi'
                  ? 'श्रमिक सहेजें'
                  : 'Register Labourer'}
            </AppButton>
          </HStack>
        </Stack>
      </AppModal>

      {/* Labour Details Modal (Profile + Attendance History + Documents) */}
      <AppModal
        open={Boolean(selectedLabourId)}
        onOpenChange={(open) => {
          if (!open) setSelectedLabourId(null);
        }}
        title={detailQuery.data?.labour.fullName ?? (locale === 'hi' ? 'श्रमिक विवरण' : 'Labour Details')}
      >
        {detailQuery.isLoading ? (
          <TableSkeleton rows={3} />
        ) : detailQuery.data ? (
          <Stack gap="4">
            <Box p="3.5" borderRadius="12px" bg="#EBF2F9" borderWidth="1px" borderColor="#DCE5EE">
              <HStack justifyContent="space-between" flexWrap="wrap" gap="2">
                <HStack gap="2">
                  <LuUserCheck size={16} color="#0F3D6E" />
                  <Text fontWeight="700" color="#0F3D6E">{detailQuery.data.labour.labourCode}</Text>
                </HStack>
                <Badge bg="#ECF7EA" color="#138808" borderRadius="full">{detailQuery.data.labour.status}</Badge>
              </HStack>
              <Text fontSize="xs" color="#111827" mt="1.5">
                {detailQuery.data.labour.projectTitle[locale]} •{' '}
                {locale === 'hi' ? `वार्ड ${detailQuery.data.labour.wardNumber}` : `Ward ${detailQuery.data.labour.wardNumber}`} •{' '}
                {detailQuery.data.labour.jobCardNumber || '—'}
              </Text>
            </Box>

            <Stack gap="2">
              <Text fontSize="sm" fontWeight="700" color="#0F3D6E">
                {locale === 'hi' ? 'उपस्थिति इतिहास' : 'Attendance History'}
              </Text>
              {detailQuery.data.attendanceHistory.length === 0 ? (
                <Text fontSize="xs" color="#64748B">
                  {locale === 'hi' ? 'अभी कोई उपस्थिति प्रविष्टि नहीं।' : 'No attendance recorded yet.'}
                </Text>
              ) : (
                detailQuery.data.attendanceHistory.map((h) => (
                  <Flex key={h.sheetId} justifyContent="space-between" p="2.5" borderRadius="10px" borderWidth="1px" borderColor="#E7EDF3">
                    <Text fontSize="xs" color="#111827">{h.attendanceDate} ({h.sheetCode})</Text>
                    <HStack gap="2">
                      <Badge bg="#FFF2E6" color="#E65100">{h.mark}</Badge>
                      <Badge bg="#EBF2F9" color="#0F3D6E">{h.verificationStatus}</Badge>
                    </HStack>
                  </Flex>
                ))
              )}
            </Stack>

            <Stack gap="2">
              <Text fontSize="sm" fontWeight="700" color="#0F3D6E">
                {locale === 'hi' ? 'दस्तावेज़ स्थिति' : 'Document Status'}
              </Text>
              {detailQuery.data.documents.length === 0 ? (
                <Text fontSize="xs" color="#64748B">
                  {locale === 'hi' ? 'कोई दस्तावेज़ अपलोड नहीं।' : 'No documents uploaded.'}
                </Text>
              ) : (
                detailQuery.data.documents.map((doc) => (
                  <Flex key={doc.id} justifyContent="space-between" p="2.5" borderRadius="10px" borderWidth="1px" borderColor="#E7EDF3">
                    <Text fontSize="xs" color="#111827">{doc.documentCode} • {doc.category}</Text>
                    <Badge bg={doc.status === 'VERIFIED' ? '#ECF7EA' : '#FFF5EB'} color={doc.status === 'VERIFIED' ? '#138808' : '#E65100'}>
                      {doc.status}
                    </Badge>
                  </Flex>
                ))
              )}
            </Stack>
          </Stack>
        ) : null}
      </AppModal>
    </Stack>
  );
}
