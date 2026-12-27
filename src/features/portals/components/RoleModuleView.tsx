import { Box, Flex, Grid, HStack, Stack, Text } from '@chakra-ui/react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { LuPlus, LuSearch } from 'react-icons/lu';
import { Link } from 'react-router-dom';
import { useLocale } from '@/i18n/I18nContext';
import { useState } from 'react';
import { ConfirmDialog } from '@/components/feedback/confirm-dialog';
import { EmptyState } from '@/components/feedback/empty-state';
import { ErrorState } from '@/components/feedback/error-state';
import { CardSkeleton, TableSkeleton } from '@/components/feedback/skeletons';
import { TextField } from '@/components/forms/text-field';
import { AppButton } from '@/components/ui/button';
import { appToaster } from '@/components/feedback/toast';
import { QUERY_KEYS } from '@/lib/query-keys';
import { useAuthQueryReady } from '@/hooks/useAuth';
import { HEADER_GRADIENT_STYLE, ICON_STROKE_WIDTH, JIVNARA_SHADOWS } from '@/theme';
import type { AppLocale } from '@/types';
import { KPIIcon } from '@/components/common/KPIIcon';
import { getPortalMetaBySlug } from '../role-metadata';
import { type PortalActionPayload, portalService } from '../services/portal.service';
import type { PortalModuleRecord, PortalRoleSlug } from '../types';
import {
  CsvExportButton,
  exportPortalCsv,
  PortalAlertStrip,
  PortalSectionCard,
  PortalStatusBadge,
} from './PortalPrimitives';
import {
  AttendanceHistoryAndReviewView,
  DailyAttendanceView,
  DailyWorkReportsView,
  LabourDocumentsView,
  LabourManagementView,
  WorksitesListView,
} from '@/features/workforce';
import {
  AdminAuditLogsWidget,
  AdminModulesWidget,
  AdminPermissionsMatrixWidget,
  AdminVillageConfigWidget,
  AttendanceMatrixWidget,
  BusinessPublicPreviewBanner,
  KotwarRoutePlannerWidget,
} from './RoleSpecialWidgets';

const CREATION_ENABLED_MODULES = new Set([
  'notices',
  'gram-sabha',
  'projects',
  'schemes',
  'proposals',
  'data-entry',
  'allocation',
  'register',
  'listings',
  'support',
  'tickets',
]);

const WORKFORCE_MATE_SLUGS = new Set([
  'works',
  'assignments',
  'labours',
  'workers',
  'attendance',
  'attendance-history',
  'documents',
  'work-reports',
  'progress',
  'worksite-photos',
  'evidence',
]);

const WORKFORCE_GRS_SLUGS = new Set([
  'labours',
  'workers',
  'attendance',
  'attendance-verification',
  'documents',
  'work-reports',
  'progress',
]);

const WORKFORCE_SACHIV_SLUGS = new Set([
  'labours',
  'attendance',
  'labour-documents',
  'work-reports',
]);

export function RoleModuleView({
  roleSlug,
  moduleSlug,
}: {
  roleSlug: PortalRoleSlug;
  moduleSlug: string;
}) {
  const locale = useLocale() as AppLocale;
  const { mocksReady, isProtectedReady } = useAuthQueryReady();
  const queryClient = useQueryClient();
  const meta = getPortalMetaBySlug(roleSlug);
  const navConfig = meta.navItems.find((item) => item.moduleSlug === moduleSlug);

  const isWorkforceOverride =
    (roleSlug === 'mate' && WORKFORCE_MATE_SLUGS.has(moduleSlug)) ||
    (roleSlug === 'grs' && WORKFORCE_GRS_SLUGS.has(moduleSlug)) ||
    (roleSlug === 'sachiv' && WORKFORCE_SACHIV_SLUGS.has(moduleSlug));

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'PENDING' | 'PROGRESS' | 'DONE'>('ALL');
  const [showCreate, setShowCreate] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newWard, setNewWard] = useState(meta.defaultScopeWard ?? '07');
  const [newNote, setNewNote] = useState('');
  const [confirmPayload, setConfirmPayload] = useState<{
    title: string;
    description: string;
    payload: PortalActionPayload;
  } | null>(null);

  const moduleQuery = useQuery({
    queryKey: QUERY_KEYS.userScoped.portalModule(roleSlug, moduleSlug),
    queryFn: () => portalService.getModule(roleSlug, moduleSlug),
    enabled: isProtectedReady && !isWorkforceOverride,
  });

  const actionMutation = useMutation({
    mutationFn: (payload: PortalActionPayload) =>
      portalService.performAction(roleSlug, moduleSlug, payload),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.userScoped.portalModule(roleSlug, moduleSlug) });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.userScoped.portalDashboard(roleSlug) });
      queryClient.invalidateQueries({ queryKey: ['user-scoped', 'portals'] });
      appToaster.create({
        type: 'success',
        title: res.message?.[locale] ?? (locale === 'hi' ? 'अद्यतन सफल रहा।' : 'Action updated.'),
      });
    },
    onError: () => {
      appToaster.create({
        type: 'error',
        title: locale === 'hi' ? 'अनुरोध पूरा नहीं हो सका। कृपया पुनः जांचें।' : 'Action failed. Please check inputs.',
      });
    },
  });

  if (isWorkforceOverride) {
    if (moduleSlug === 'labours' || moduleSlug === 'workers') {
      return <LabourManagementView portalLabel={meta.portalName} />;
    }
    if (roleSlug === 'mate' && moduleSlug === 'attendance') {
      return <DailyAttendanceView />;
    }
    if (
      moduleSlug === 'attendance' ||
      moduleSlug === 'attendance-history' ||
      moduleSlug === 'attendance-verification'
    ) {
      return (
        <AttendanceHistoryAndReviewView
          portalLabel={meta.portalName}
          heading={
            roleSlug === 'mate'
              ? { hi: 'उपस्थिति इतिहास व सुधार', en: 'Attendance History & Corrections' }
              : { hi: 'उपस्थिति समीक्षा व सत्यापन', en: 'Attendance Verification & Reports' }
          }
        />
      );
    }
    if (moduleSlug === 'documents' || moduleSlug === 'labour-documents') {
      return <LabourDocumentsView portalLabel={meta.portalName} />;
    }
    if (moduleSlug === 'work-reports') {
      return <DailyWorkReportsView portalLabel={meta.portalName} />;
    }
    return (
      <WorksitesListView
        portalLabel={meta.portalName}
        title={
          moduleSlug === 'worksite-photos' || moduleSlug === 'evidence'
            ? { hi: 'कार्यस्थल फ़ोटो व प्रगति', en: 'Worksite Photos & Stage Media' }
            : undefined
        }
      />
    );
  }

  if (!mocksReady || (moduleQuery.isLoading && !moduleQuery.data)) {
    return (
      <Stack gap="5" aria-busy="true">
        <CardSkeleton count={1} />
        <TableSkeleton rows={5} />
      </Stack>
    );
  }

  if (moduleQuery.isError && !moduleQuery.data) {
    return (
      <ErrorState
        title={locale === 'hi' ? 'मॉड्यूल डेटा लोड नहीं हो सका' : 'Unable to load module'}
        description={
          locale === 'hi'
            ? 'डेटा लोड करने में त्रुटि हुई। कृपया पुनः प्रयास करें।'
            : 'Failed to load module records. Please try again.'
        }
        retryLabel={locale === 'hi' ? 'पुनः प्रयास करें' : 'Retry'}
        onRetry={() => void moduleQuery.refetch()}
      />
    );
  }

  if (!moduleQuery.data) {
    return (
      <Stack gap="5" aria-busy="true">
        <CardSkeleton count={1} />
        <TableSkeleton rows={5} />
      </Stack>
    );
  }

  const data = moduleQuery.data;
  const records = data.records.filter((item) => {
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      item.code.toLowerCase().includes(q) ||
      item.title.hi.toLowerCase().includes(q) ||
      item.title.en.toLowerCase().includes(q) ||
      item.assigneeOrOwner.toLowerCase().includes(q);
    if (!matchesSearch) return false;
    if (statusFilter === 'PENDING') {
      return item.statusTone === 'pending' || item.statusTone === 'returned' || item.statusTone === 'rejected';
    }
    if (statusFilter === 'PROGRESS') return item.statusTone === 'inProgress' || item.statusTone === 'info';
    if (statusFilter === 'DONE') return item.statusTone === 'completed' || item.statusTone === 'approved';
    return true;
  });

  const handleCreateSubmit = async () => {
    if (newTitle.trim().length < 3) {
      appToaster.create({
        type: 'error',
        title: locale === 'hi' ? 'कम से कम 3 अक्षरों का शीर्षक दर्ज करें।' : 'Enter at least 3 characters title.',
      });
      return;
    }
    await actionMutation.mutateAsync({
      actionType: 'CREATE_RECORD',
      titleHi: newTitle.trim(),
      titleEn: newTitle.trim(),
      wardNumber: newWard,
      note: newNote.trim() || newTitle.trim(),
      nextStatusKey: roleSlug === 'sachiv' && moduleSlug === 'notices' ? 'PUBLISHED' : 'SUBMITTED',
      nextStatusHi: roleSlug === 'sachiv' && moduleSlug === 'notices' ? 'प्रकाशित' : 'प्रेषित',
      nextStatusEn: roleSlug === 'sachiv' && moduleSlug === 'notices' ? 'Published' : 'Submitted',
      nextTone: roleSlug === 'sachiv' && moduleSlug === 'notices' ? 'completed' : 'info',
    });
    setNewTitle('');
    setNewNote('');
    setShowCreate(false);
  };

  const renderRecordActions = (item: PortalModuleRecord) => {
    if (roleSlug === 'sachiv' && moduleSlug === 'complaints') {
      return (
        <HStack gap="1.5" flexWrap="wrap">
          <AppButton
            size="sm"
            variant="secondary"
            onClick={() =>
              actionMutation.mutate({
                actionType: 'UPDATE_RECORD',
                recordId: item.id,
                nextStatusKey: 'ASSIGNED',
                nextStatusHi: 'वार्ड पंच को आवंटित',
                nextStatusEn: 'Assigned to Panch',
                nextTone: 'inProgress',
                assignee: locale === 'hi' ? 'दिलीप बिसेन (पंच)' : 'Dilip Bisen (Panch)',
                note:
                  locale === 'hi'
                    ? 'सचिव द्वारा वार्ड निरीक्षण हेतु आवंटित।'
                    : 'Assigned by Sachiv for ward inspection.',
              })
            }
          >
            {locale === 'hi' ? 'आवंटित करें' : 'Assign'}
          </AppButton>
          <AppButton
            size="sm"
            variant="primary"
            onClick={() =>
              setConfirmPayload({
                title: locale === 'hi' ? 'शिकायत निराकृत घोषित करें?' : 'Mark Complaint Resolved?',
                description: item.title[locale],
                payload: {
                  actionType: 'UPDATE_RECORD',
                  recordId: item.id,
                  nextStatusKey: 'RESOLVED',
                  nextStatusHi: 'निराकृत',
                  nextStatusEn: 'Resolved',
                  nextTone: 'completed',
                  note:
                    locale === 'hi'
                      ? 'सचिव कार्यालय द्वारा साक्ष्य सहित शिकायत निराकृत।'
                      : 'Complaint resolved by Sachiv office with supporting evidence.',
                },
              })
            }
          >
            {locale === 'hi' ? 'निराकृत' : 'Resolve'}
          </AppButton>
        </HStack>
      );
    }

    if (roleSlug === 'sachiv' && moduleSlug === 'notices') {
      return (
        <AppButton
          size="sm"
          variant="primary"
          onClick={() =>
            setConfirmPayload({
              title: locale === 'hi' ? 'सूचना प्रकाशित करें?' : 'Publish Notice to Citizen & Kotwar?',
              description: item.title[locale],
              payload: {
                actionType: 'UPDATE_RECORD',
                recordId: item.id,
                nextStatusKey: 'PUBLISHED',
                nextStatusHi: 'प्रकाशित',
                nextStatusEn: 'Published',
                nextTone: 'completed',
                note:
                  locale === 'hi'
                    ? 'नागरिक सूचना पटल पर प्रकाशित एवं कोटवार को वितरण हेतु भेजा गया।'
                    : 'Published to Citizen Notice Board and dispatched to Kotwar for delivery.',
              },
            })
          }
        >
          {locale === 'hi' ? 'प्रकाशित करें' : 'Publish'}
        </AppButton>
      );
    }

    if (roleSlug === 'sachiv' && moduleSlug === 'services') {
      return (
        <HStack gap="1.5" flexWrap="wrap">
          <AppButton
            size="sm"
            variant="primary"
            onClick={() =>
              setConfirmPayload({
                title: locale === 'hi' ? 'व्यवसाय सूची स्वीकृत करें?' : 'Approve Business Listing?',
                description: item.title[locale],
                payload: {
                  actionType: 'UPDATE_RECORD',
                  recordId: item.id,
                  nextStatusKey: 'VERIFIED',
                  nextStatusHi: 'सत्यापित व सक्रिय',
                  nextStatusEn: 'Verified & Live',
                  nextTone: 'completed',
                  note:
                    locale === 'hi'
                      ? 'नागरिक स्थानीय सेवा निर्देशिका में प्रकाशन हेतु स्वीकृत।'
                      : 'Approved for publication in Citizen Local Services directory.',
                },
              })
            }
          >
            {locale === 'hi' ? 'स्वीकृत' : 'Approve'}
          </AppButton>
          <AppButton
            size="sm"
            variant="outline"
            onClick={() =>
              actionMutation.mutate({
                actionType: 'UPDATE_RECORD',
                recordId: item.id,
                nextStatusKey: 'REJECTED',
                nextStatusHi: 'संशोधन हेतु वापस',
                nextStatusEn: 'Returned',
                nextTone: 'returned',
                note:
                  locale === 'hi'
                    ? 'संपर्क विवरण व दस्तावेज़ पुनः जांच हेतु लौटाया गया।'
                    : 'Returned for contact details and document re-verification.',
              })
            }
          >
            {locale === 'hi' ? 'वापस करें' : 'Return'}
          </AppButton>
        </HStack>
      );
    }

    if (roleSlug === 'business' && (moduleSlug === 'availability' || moduleSlug === 'listings')) {
      return (
        <AppButton
          size="sm"
          variant="primary"
          onClick={() =>
            actionMutation.mutate({
              actionType: 'UPDATE_RECORD',
              recordId: item.id,
              nextStatusKey: item.statusKey === 'PAUSED' ? 'VERIFIED' : 'PAUSED',
              nextStatusHi: item.statusKey === 'PAUSED' ? 'सक्रिय उपलब्ध' : 'अस्थायी बंद',
              nextStatusEn: item.statusKey === 'PAUSED' ? 'Available Live' : 'Paused',
              nextTone: item.statusKey === 'PAUSED' ? 'completed' : 'returned',
              note:
                locale === 'hi'
                  ? 'सार्वजनिक उपलब्धता स्थिति बदली गई।'
                  : 'Public availability status updated.',
            })
          }
        >
          {item.statusKey === 'PAUSED'
            ? locale === 'hi'
              ? 'सेवा चालू करें'
              : 'Resume Listing'
            : locale === 'hi'
              ? 'अस्थायी रोकें'
              : 'Pause Availability'}
        </AppButton>
      );
    }

    if (roleSlug === 'admin' && moduleSlug === 'users') {
      return (
        <AppButton
          size="sm"
          variant={item.statusKey === 'ACTIVE' ? 'outline' : 'primary'}
          onClick={() =>
            setConfirmPayload({
              title: locale === 'hi' ? 'खाता स्थिति बदलें?' : 'Toggle Account Status?',
              description: item.title[locale],
              payload: {
                actionType: 'UPDATE_RECORD',
                recordId: item.id,
                nextStatusKey: item.statusKey === 'ACTIVE' ? 'DISABLED' : 'ACTIVE',
                nextStatusHi: item.statusKey === 'ACTIVE' ? 'निष्क्रिय' : 'सक्रिय',
                nextStatusEn: item.statusKey === 'ACTIVE' ? 'Disabled' : 'Active',
                nextTone: item.statusKey === 'ACTIVE' ? 'rejected' : 'completed',
                note:
                  locale === 'hi'
                    ? 'एडमिन द्वारा खाता स्थिति अद्यतन।'
                    : 'Account status updated by Super Admin.',
              },
            })
          }
        >
          {item.statusKey === 'ACTIVE' ? (locale === 'hi' ? 'निष्क्रिय करें' : 'Disable') : locale === 'hi' ? 'सक्रिय करें' : 'Activate'}
        </AppButton>
      );
    }

    return (
      <AppButton
        size="sm"
        variant="secondary"
        onClick={() =>
          actionMutation.mutate({
            actionType: 'UPDATE_RECORD',
            recordId: item.id,
            nextStatusKey: 'COMPLETED',
            nextStatusHi: 'अद्यतन पूर्ण',
            nextStatusEn: 'Completed',
            nextTone: 'completed',
            note:
              locale === 'hi'
                ? `${meta.title.hi} द्वारा प्रगति अद्यतन की गई।`
                : `Progress updated by ${meta.title.en}.`,
          })
        }
      >
        {locale === 'hi' ? 'अद्यतन करें' : 'Mark Done'}
      </AppButton>
    );
  };

  return (
    <Stack gap="5">
      {/* Header Row with Jivnara 105deg Header Gradient */}
      <Flex
        borderWidth="1px"
        borderColor="#E7EDF3"
        borderRadius="18px"
        p={{ base: '4', md: '5' }}
        boxShadow={JIVNARA_SHADOWS.cardAndKpi}
        style={HEADER_GRADIENT_STYLE}
        alignItems={{ base: 'flex-start', md: 'center' }}
        justifyContent="space-between"
        gap="3"
        direction={{ base: 'column', md: 'row' }}
      >
        <HStack gap="3.5" alignItems="center">
          <KPIIcon iconKey={navConfig?.iconKey ?? 'panchayat'} size={48} iconSize={24} />
          <Stack gap="0.5">
            <Text fontSize="0.75rem" fontWeight="700" color="#0F3D6E">
              {navConfig?.flowId ?? roleSlug.toUpperCase()} • {meta.title[locale]}
            </Text>
            <Text as="h1" fontSize={{ base: '1.375rem', md: '1.625rem' }} fontWeight="700" color="#111827" lineHeight="1.35">
              {locale === 'hi' ? navConfig?.labelHi ?? moduleSlug : navConfig?.labelEn ?? moduleSlug}
            </Text>
          </Stack>
        </HStack>

        <HStack gap="2.5" flexWrap="wrap">
          {CREATION_ENABLED_MODULES.has(moduleSlug) ? (
            <AppButton size="sm" variant="primary" onClick={() => setShowCreate((prev) => !prev)}>
              <LuPlus size={15} strokeWidth={ICON_STROKE_WIDTH} />
              {locale === 'hi' ? 'नया जोड़ें' : 'Add New'}
            </AppButton>
          ) : null}
          <CsvExportButton
            label={locale === 'hi' ? 'CSV निर्यात' : 'Export CSV'}
            onExport={() =>
              exportPortalCsv(
                `${roleSlug}-${moduleSlug}.csv`,
                ['Code', 'Title', 'Status', 'Ward', 'Owner'],
                records.map((r) => [r.code, r.title[locale], r.statusLabel[locale], r.wardNumber, r.assigneeOrOwner]),
              )
            }
          />
        </HStack>
      </Flex>

      {/* Role-Specific Special Interactive Workflows */}
      {roleSlug === 'business' && (moduleSlug === 'public-profile' || moduleSlug === 'availability') ? (
        <BusinessPublicPreviewBanner locale={locale} />
      ) : null}

      {roleSlug === 'sahayak-sachiv' && moduleSlug === 'revisions' ? (
        <PortalAlertStrip tone="warning">
          {locale === 'hi'
            ? 'संशोधन तुलना मोड: पुरानी प्रविष्टि (खसरा 114/2 अधूरा) -> संशोधित प्रविष्टि (खसरा 114/2-ब सत्यापित रकबा)। अद्यतन कर सचिव को पुनः भेजें।'
            : 'Revision Version Compare: Old (Plot 114/2 incomplete) -> Revised (Plot 114/2-B verified). Click Mark Done to resubmit to Sachiv.'}
        </PortalAlertStrip>
      ) : null}

      {data.attendanceEntries ? (
        <AttendanceMatrixWidget
          roleSlug={roleSlug}
          entries={data.attendanceEntries}
          locale={locale}
          onAction={async (payload) => {
            await actionMutation.mutateAsync(payload);
          }}
        />
      ) : null}

      {data.routeStops ? (
        <KotwarRoutePlannerWidget
          stops={data.routeStops}
          locale={locale}
          onAction={async (payload) => {
            await actionMutation.mutateAsync(payload);
          }}
        />
      ) : null}

      {data.adminPermissions ? (
        <AdminPermissionsMatrixWidget
          rows={data.adminPermissions}
          locale={locale}
          onToggle={async (targetRole, permissionKey, enabled) => {
            await actionMutation.mutateAsync({
              actionType: 'TOGGLE_PERMISSION',
              targetRole,
              permissionKey,
              enabled,
            });
          }}
        />
      ) : null}

      {data.adminModules ? (
        <AdminModulesWidget
          modules={data.adminModules}
          locale={locale}
          onToggle={async (moduleId, targetChannel) => {
            await actionMutation.mutateAsync({ actionType: 'TOGGLE_MODULE', moduleId, targetChannel });
          }}
        />
      ) : null}

      {data.villageConfig ? (
        <AdminVillageConfigWidget
          config={data.villageConfig}
          locale={locale}
          onSave={async (villageDistrict, villagePincode) => {
            await actionMutation.mutateAsync({
              actionType: 'UPDATE_VILLAGE_CONFIG',
              villageDistrict,
              villagePincode,
            });
          }}
        />
      ) : null}

      {data.auditLogs ? <AdminAuditLogsWidget logs={data.auditLogs} locale={locale} /> : null}

      {/* Create Form */}
      {showCreate ? (
        <PortalSectionCard title={locale === 'hi' ? 'नवीन प्रविष्टि जोड़ें' : 'Create New Entry'}>
          <Grid templateColumns={{ base: '1fr', md: '2fr 1fr' }} gap="4">
            <TextField
              label={locale === 'hi' ? 'शीर्षक / विषय' : 'Title / Subject'}
              required
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder={locale === 'hi' ? 'स्पष्ट विवरण लिखें...' : 'Enter clear title...'}
            />
            <TextField
              label={locale === 'hi' ? 'वार्ड / क्षेत्र' : 'Ward / Scope'}
              value={newWard}
              onChange={(e) => setNewWard(e.target.value)}
            />
          </Grid>
          <Box mt="3">
            <TextField
              label={locale === 'hi' ? 'सारांश एवं टिप्पणी' : 'Summary / Notes'}
              value={newNote}
              onChange={(e) => setNewNote(e.target.value)}
              placeholder={locale === 'hi' ? 'कार्यालय उपयोग हेतु विवरण' : 'Details for record'}
            />
          </Box>
          <HStack gap="2.5" mt="4">
            <AppButton size="sm" variant="primary" loading={actionMutation.isPending} onClick={handleCreateSubmit}>
              {locale === 'hi' ? 'सुरक्षित कर प्रेषित करें' : 'Save & Submit'}
            </AppButton>
            <AppButton size="sm" variant="outline" onClick={() => setShowCreate(false)}>
              {locale === 'hi' ? 'रद्द करें' : 'Cancel'}
            </AppButton>
          </HStack>
        </PortalSectionCard>
      ) : null}

      {/* Search & Filter Records List */}
      {data.records.length > 0 || showCreate ? (
        <PortalSectionCard
          title={locale === 'hi' ? `अभिलेख सूची (${records.length})` : `Records List (${records.length})`}
          action={
            <Flex gap="2" flexWrap="wrap" alignItems="center">
              <Flex alignItems="center" borderWidth="1px" borderColor="#DCE5EE" borderRadius="12px" px="3" bg="#FFFFFF" minH="46px" boxShadow={JIVNARA_SHADOWS.searchAndButton}>
                <LuSearch size={16} color="#0F3D6E" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={locale === 'hi' ? 'खोजें...' : 'Search...'}
                  style={{ border: 'none', outline: 'none', background: 'transparent', paddingLeft: '8px', fontSize: '0.875rem', color: '#111827' }}
                />
              </Flex>
              {(['ALL', 'PENDING', 'PROGRESS', 'DONE'] as const).map((tab) => {
                const isSelected = statusFilter === tab;
                return (
                  <AppButton
                    key={tab}
                    size="sm"
                    variant="outline"
                    onClick={() => setStatusFilter(tab)}
                    style={
                      isSelected
                        ? {
                            backgroundColor: '#EBF2F9',
                            color: '#0F3D6E',
                            borderColor: '#0F3D6E',
                          }
                        : {
                            backgroundColor: '#FFFFFF',
                            color: '#111827',
                            borderColor: '#DCE5EE',
                          }
                    }
                  >
                    {tab}
                  </AppButton>
                );
              })}
            </Flex>
          }
        >
          {records.length === 0 ? (
            <EmptyState
              title={locale === 'hi' ? 'कोई मिलान रिकॉर्ड नहीं मिला' : 'No matching records'}
              description={locale === 'hi' ? 'फ़िल्टर बदलें या नया रिकॉर्ड जोड़ें।' : 'Adjust your search filter or add a new item.'}
            />
          ) : (
            <>
              {/* Desktop Wide Table */}
              <Box display={{ base: 'none', md: 'block' }} overflowX="auto">
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr>
                      <th style={{ textAlign: 'left', padding: '10px 12px' }}>{locale === 'hi' ? 'कोड एवं शीर्षक' : 'Code & Title'}</th>
                      <th style={{ textAlign: 'left', padding: '10px 12px' }}>{locale === 'hi' ? 'वार्ड / प्रभारी' : 'Ward & Assignee'}</th>
                      <th style={{ textAlign: 'left', padding: '10px 12px' }}>{locale === 'hi' ? 'स्थिति' : 'Status'}</th>
                      <th style={{ textAlign: 'right', padding: '10px 12px' }}>{locale === 'hi' ? 'कार्रवाई' : 'Actions'}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {records.map((item) => (
                      <tr key={item.id}>
                        <td style={{ padding: '12px', maxWidth: '380px' }}>
                          <Link
                            to={`${meta.rootRoute}/${moduleSlug}/${item.id}`}
                            style={{ color: '#0F3D6E', fontWeight: 700, fontSize: '0.8125rem', textDecoration: 'none' }}
                          >
                            {item.code}
                          </Link>
                          <Text fontWeight="700" color="#111827" fontSize="0.9375rem">
                            {item.title[locale]}
                          </Text>
                          <Text fontSize="0.8125rem" color="#64748B">
                            {item.subtitle[locale]}
                          </Text>
                        </td>
                        <td style={{ padding: '12px' }}>
                          <Text fontSize="0.875rem" fontWeight="600" color="#0F3D6E">
                            {locale === 'hi' ? `वार्ड ${item.wardNumber}` : `Ward ${item.wardNumber}`}
                          </Text>
                          <Text fontSize="0.8125rem" color="#64748B">
                            {item.assigneeOrOwner}
                          </Text>
                        </td>
                        <td style={{ padding: '12px' }}>
                          <PortalStatusBadge tone={item.statusTone} label={item.statusLabel[locale]} />
                        </td>
                        <td style={{ padding: '12px', textAlign: 'right' }}>
                          <Flex justifyContent="flex-end" alignItems="center" gap="2" flexWrap="wrap">
                            {renderRecordActions(item)}
                            <Link
                              to={`${meta.rootRoute}/${moduleSlug}/${item.id}`}
                              style={{ fontSize: '0.875rem', fontWeight: 700, color: '#0F3D6E', whiteSpace: 'nowrap' }}
                            >
                              {locale === 'hi' ? 'विवरण' : 'Details'}
                            </Link>
                          </Flex>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </Box>

              {/* Mobile Friendly Record Cards (320px - 767px) */}
              <Stack display={{ base: 'flex', md: 'none' }} gap="3">
                {records.map((item) => (
                  <Box
                    key={`${item.id}-mob`}
                    p="4"
                    borderWidth="1px"
                    borderColor="#E7EDF3"
                    borderRadius="18px"
                    bg="#FFFFFF"
                    boxShadow={JIVNARA_SHADOWS.cardAndKpi}
                  >
                    <Stack gap="2.5">
                      <Flex justifyContent="space-between" alignItems="center" gap="2" flexWrap="wrap">
                        <Link
                          to={`${meta.rootRoute}/${moduleSlug}/${item.id}`}
                          style={{ color: '#0F3D6E', fontWeight: 700, fontSize: '0.8125rem', textDecoration: 'none' }}
                        >
                          {item.code}
                        </Link>
                        <PortalStatusBadge tone={item.statusTone} label={item.statusLabel[locale]} />
                      </Flex>
                      <Text fontWeight="700" color="#111827" fontSize="0.9375rem" lineHeight="1.45">
                        {item.title[locale]}
                      </Text>
                      <Text fontSize="0.8125rem" color="#64748B">
                        {item.subtitle[locale]}
                      </Text>
                      <Text fontSize="0.8125rem" color="#111827" fontWeight="600">
                        {locale === 'hi' ? `वार्ड ${item.wardNumber}` : `Ward ${item.wardNumber}`} • {item.assigneeOrOwner}
                      </Text>
                      <Flex gap="2" flexWrap="wrap" alignItems="center" pt="1">
                        {renderRecordActions(item)}
                        <Link
                          to={`${meta.rootRoute}/${moduleSlug}/${item.id}`}
                          style={{
                            minHeight: '44px',
                            display: 'inline-flex',
                            alignItems: 'center',
                            padding: '0 12px',
                            fontSize: '0.875rem',
                            fontWeight: 700,
                            color: '#0F3D6E',
                          }}
                        >
                          {locale === 'hi' ? 'विवरण →' : 'Details →'}
                        </Link>
                      </Flex>
                    </Stack>
                  </Box>
                ))}
              </Stack>
            </>
          )}
        </PortalSectionCard>
      ) : null}

      <ConfirmDialog
        open={Boolean(confirmPayload)}
        onOpenChange={(open) => {
          if (!open) setConfirmPayload(null);
        }}
        title={confirmPayload?.title ?? ''}
        description={confirmPayload?.description ?? ''}
        confirmLabel={locale === 'hi' ? 'पुष्टि करें' : 'Confirm'}
        cancelLabel={locale === 'hi' ? 'रद्द करें' : 'Cancel'}
        onConfirm={() => {
          if (confirmPayload) {
            actionMutation.mutate(confirmPayload.payload);
            setConfirmPayload(null);
          }
        }}
      />
    </Stack>
  );
}
