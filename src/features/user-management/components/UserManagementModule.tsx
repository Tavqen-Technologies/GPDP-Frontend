import { Badge, Box, Flex, HStack, SimpleGrid, Stack, Text } from '@chakra-ui/react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { LuActivity, LuBriefcase, LuCircleCheck, LuEye, LuKeyRound, LuMailCheck, LuPower, LuShieldAlert, LuUserPlus, LuUsers, LuCircleX } from 'react-icons/lu';
import { useLocale } from '@/i18n/I18nContext';
import { useState } from 'react';
import { BaseCard } from '@/components/cards/base-card';
import { DashboardStatCard } from '@/components/cards/stat-card';
import { PageHero } from '@/components/common/PageHero';
import { Pagination } from '@/components/data-display/pagination';
import { SearchBar } from '@/components/data-display/search-bar';
import { ConfirmDialog } from '@/components/feedback/confirm-dialog';
import { EmptyState } from '@/components/feedback/empty-state';
import { ErrorState } from '@/components/feedback/error-state';
import { CardSkeleton } from '@/components/feedback/skeletons';
import { notify } from '@/components/feedback/toast';
import { SelectField } from '@/components/forms/select-field';
import { TextField } from '@/components/forms/text-field';
import { AppButton } from '@/components/ui/button';
import { ROLES_CONFIG } from '@/config/roles.config';
import { QUERY_KEYS } from '@/lib/query-keys';
import { useAuthQueryReady } from '@/hooks/useAuth';
import { AppApiError } from '@/services/api/errors';
import { ICON_SIZES, ICON_STROKE_WIDTH } from '@/theme';
import {
  USER_ROLES,
  type AccountStatus,
  type AppLocale,
  type BusinessVerificationItem,
  type User,
} from '@/types';
import { canManageUserAccount, canViewUserAccount, getCreatableRoles } from '@/utils/authorization';
import { userService } from '../services/user.service';
import { AddUserModal } from './AddUserModal';
import { UserDetailModal } from './UserDetailModal';

const STATUS_BADGE_MAP: Record<AccountStatus, { bg: string; fg: string; hi: string; en: string }> = {
  ACTIVE: { bg: '#ECF7EA', fg: '#138808', hi: 'सक्रिय', en: 'Active' },
  PENDING_ACTIVATION: { bg: '#FFF5EB', fg: '#E65100', hi: 'सक्रियण लंबित', en: 'Pending Activation' },
  PENDING_VERIFICATION: { bg: '#EBF2F9', fg: '#0F3D6E', hi: 'सत्यापन लंबित', en: 'Pending Verification' },
  INACTIVE: { bg: '#E7EDF3', fg: '#64748B', hi: 'निष्क्रिय', en: 'Inactive' },
  SUSPENDED: { bg: '#FEE2E2', fg: '#B91C1C', hi: 'निलंबित', en: 'Suspended' },
  REJECTED: { bg: '#FEE2E2', fg: '#B91C1C', hi: 'अस्वीकृत', en: 'Rejected' },
  ARCHIVED: { bg: '#FFF2E6', fg: '#E65100', hi: 'संग्रहीत', en: 'Archived' },
};

export function UserManagementModule({
  roleSlug,
}: {
  roleSlug: 'sarpanch' | 'sachiv' | 'grs' | 'admin';
}) {
  const locale = useLocale() as AppLocale;
  const queryClient = useQueryClient();
  const { mocksReady, isProtectedReady, user: currentUser } = useAuthQueryReady();
  const actorId = currentUser?.id ?? 'anonymous';

  const [activeTab, setActiveTab] = useState<'USERS' | 'VERIFICATIONS' | 'LOGS'>('USERS');
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');
  const [page, setPage] = useState(1);

  const [addOpen, setAddOpen] = useState(false);
  const [detailUserId, setDetailUserId] = useState<string | null>(null);
  const [confirmAction, setConfirmAction] = useState<{
    type: 'DEACTIVATE' | 'ACTIVATE' | 'RESET_PASSWORD';
    target: User;
  } | null>(null);
  const [rejectTarget, setRejectTarget] = useState<BusinessVerificationItem | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  const usersQuery = useQuery({
    queryKey: QUERY_KEYS.userScoped.userManagementList(actorId, roleSlug, {
      page,
      search,
      roleFilter,
      statusFilter,
      sortBy,
    }),
    queryFn: () =>
      userService.listUsers({
        page,
        limit: 8,
        search: search.trim() || undefined,
        role: roleFilter || undefined,
        status: statusFilter || undefined,
        sortBy,
        sortOrder: sortBy === 'createdAt' ? 'desc' : 'asc',
      }),
    enabled: isProtectedReady,
  });

  const panchayatsQuery = useQuery({
    queryKey: QUERY_KEYS.userScoped.userManagementPanchayats(actorId),
    queryFn: () => userService.listPanchayats(),
    enabled: isProtectedReady && currentUser?.role === USER_ROLES.TAVQEN_ADMIN && addOpen,
  });

  const logsQuery = useQuery({
    queryKey: QUERY_KEYS.userScoped.userManagementAuditLogs(actorId, roleSlug),
    queryFn: () => userService.listAuditLogs(),
    enabled: isProtectedReady && activeTab === 'LOGS',
  });

  const verificationsQuery = useQuery({
    queryKey: QUERY_KEYS.userScoped.userManagementVerifications(actorId),
    queryFn: () => userService.listBusinessVerifications(),
    enabled: isProtectedReady && roleSlug === 'sachiv',
  });

  const statusMutation = useMutation({
    mutationFn: ({ targetId, status }: { targetId: string; status: AccountStatus }) =>
      userService.updateUserStatus(targetId, { status }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: QUERY_KEYS.userScoped.userManagementAll });
      notify.success({ title: locale === 'hi' ? 'खाता स्थिति अपडेट की गई' : 'Account status updated' });
      setConfirmAction(null);
    },
    onError: (err) => {
      notify.error({
        title: locale === 'hi' ? 'अनुमति अस्वीकृत' : 'Action Blocked',
        description: err instanceof AppApiError ? err.messageKey : undefined,
      });
    },
  });

  const resendMutation = useMutation({
    mutationFn: (targetId: string) => userService.resendInvitation(targetId),
    onSuccess: (res) => {
      notify.success({
        title: locale === 'hi' ? 'निमंत्रण पुनः भेजा गया' : 'Activation Invitation Sent',
        description: `${res.data.user.loginId} • ${res.data.activationToken}`,
      });
    },
  });

  const resetPwdMutation = useMutation({
    mutationFn: (targetId: string) => userService.resetUserPassword(targetId),
    onSuccess: async (res) => {
      await queryClient.invalidateQueries({ queryKey: QUERY_KEYS.userScoped.userManagementAll });
      setConfirmAction(null);
      notify.success({
        title: locale === 'hi' ? 'पासवर्ड रीसेट प्रारंभ किया गया' : 'Password Reset Initiated',
        description: res.data.user.loginId,
      });
    },
  });

  const approveBizMutation = useMutation({
    mutationFn: (id: string) => userService.approveBusiness(id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: QUERY_KEYS.userScoped.userManagementAll });
      notify.success({ title: locale === 'hi' ? 'व्यवसाय स्वीकृत किया गया' : 'Business Verified & Activated' });
    },
  });

  const rejectBizMutation = useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) =>
      userService.rejectBusiness(id, reason),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: QUERY_KEYS.userScoped.userManagementAll });
      setRejectTarget(null);
      setRejectReason('');
      notify.info({ title: locale === 'hi' ? 'व्यवसाय पंजीकरण अस्वीकृत' : 'Business Registration Rejected' });
    },
  });

  const summary = usersQuery.data?.data.summary ?? {
    total: 0,
    active: 0,
    inactive: 0,
    pendingActivation: 0,
    pendingVerification: 0,
  };
  const usersList = usersQuery.data?.data.items ?? [];
  const pagination = usersQuery.data?.data.pagination;
  const creatableRoles = currentUser ? getCreatableRoles(currentUser.role) : [];
  const pendingVerificationsCount = (verificationsQuery.data?.data.items ?? []).filter(
    (v) => v.status === 'PENDING_VERIFICATION',
  ).length;

  const headingByPortal = {
    sarpanch: {
      hi: 'सरपंच — अधिकारी व खाता प्रबंधन',
      en: 'Sarpanch — Official User Management',
      subHi: 'उप-सरपंच और सचिव खाते बनाएं, सक्रिय करें और पंचायत उपयोगकर्ताओं की निगरानी करें।',
      subEn: 'Provision Up-Sarpanch & Sachiv accounts, manage activation, and review Panchayat access logs.',
    },
    sachiv: {
      hi: 'सचिव — ग्राम कर्मचारी एवं व्यवसाय सत्यापन',
      en: 'Sachiv — Staff Accounts & Business Verification',
      subHi: 'सहायक सचिव, पंच, कोटवार, GRS खाते बनाएं और स्थानीय व्यवसाय पंजीकरण सत्यापित करें।',
      subEn: 'Manage Sahayak Sachiv, Panch, Kotwar & GRS accounts and verify local business owners.',
    },
    grs: {
      hi: 'GRS — मनरेगा मेट प्रबंधन',
      en: 'GRS — MGNREGA Mate Management',
      subHi: 'मेट खाते बनाएं, कार्य जिम्मेदारियां आवंटित करें और सक्रिय/निष्क्रिय स्थिति नियंत्रित करें।',
      subEn: 'Provision unique Mate Login IDs, manage active status, and oversee Mate attendance.',
    },
    admin: {
      hi: 'TAVQEN एडमिन — प्लेटफ़ॉर्म उपयोगकर्ता प्रबंधन',
      en: 'TAVQEN Admin — Platform User & Sarpanch Governance',
      subHi: 'ग्राम पंचायत सरपंच खाते प्रारंभ करें और तकनीकी ऑडिट लॉग की निगरानी करें।',
      subEn: 'Provision initial Sarpanch accounts and monitor platform security & audit logs.',
    },
  }[roleSlug];

  return (
    <Stack gap="5">
      <PageHero
        compact
        title={locale === 'hi' ? headingByPortal.hi : headingByPortal.en}
        subtitle={locale === 'hi' ? headingByPortal.subHi : headingByPortal.subEn}
        iconKey="users"
        actions={
          creatableRoles.length > 0 && currentUser ? (
            <AppButton
              variant="primary"
              startIcon={<LuUserPlus size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} />}
              onClick={() => setAddOpen(true)}
            >
              {locale === 'hi' ? 'नया उपयोगकर्ता जोड़ें' : 'Add New User'}
            </AppButton>
          ) : null
        }
      />

      {/* 5 Summary KPI Cards */}
      <SimpleGrid columns={{ base: 2, md: 3, xl: 5 }} gap="4">
        <DashboardStatCard
          title={locale === 'hi' ? 'कुल उपयोगकर्ता' : 'Total Users'}
          value={summary.total}
          tone="blue"
          iconKey="users"
        />
        <DashboardStatCard
          title={locale === 'hi' ? 'सक्रिय खाते' : 'Active Users'}
          value={summary.active}
          tone="green"
          iconKey="approvals"
        />
        <DashboardStatCard
          title={locale === 'hi' ? 'निष्क्रिय / संग्रहीत' : 'Inactive / Archived'}
          value={summary.inactive}
          tone="red"
          iconKey="issues"
        />
        <DashboardStatCard
          title={locale === 'hi' ? 'सक्रियण लंबित' : 'Pending Activation'}
          value={summary.pendingActivation}
          tone="amber"
          iconKey="revisions"
        />
        <DashboardStatCard
          title={locale === 'hi' ? 'सत्यापन लंबित' : 'Pending Verification'}
          value={roleSlug === 'sachiv' ? pendingVerificationsCount : summary.pendingVerification}
          tone="purple"
          iconKey="verification"
        />
      </SimpleGrid>

      {/* Sub-Tabs for Verifications (Sachiv) & Activity Logs */}
      <HStack gap="2" flexWrap="wrap">
        <AppButton
          size="sm"
          variant={activeTab === 'USERS' ? 'primary' : 'outline'}
          startIcon={<LuUsers size={15} />}
          onClick={() => setActiveTab('USERS')}
        >
          {locale === 'hi' ? 'उपयोगकर्ता निर्देशिका' : 'Users Directory'} ({summary.total})
        </AppButton>

        {roleSlug === 'sachiv' ? (
          <AppButton
            size="sm"
            variant={activeTab === 'VERIFICATIONS' ? 'primary' : 'outline'}
            startIcon={<LuBriefcase size={15} />}
            onClick={() => setActiveTab('VERIFICATIONS')}
          >
            {locale === 'hi' ? 'व्यवसाय सत्यापन' : 'Business Verifications'} ({pendingVerificationsCount})
          </AppButton>
        ) : null}

        <AppButton
          size="sm"
          variant={activeTab === 'LOGS' ? 'primary' : 'outline'}
          startIcon={<LuActivity size={15} />}
          onClick={() => setActiveTab('LOGS')}
        >
          {locale === 'hi' ? 'खाता गतिविधि लॉग' : 'Activity Audit Logs'}
        </AppButton>
      </HStack>

      {activeTab === 'USERS' ? (
        <Stack gap="4">
          {/* Filters Bar */}
          <BaseCard>
            <SimpleGrid columns={{ base: 1, md: 4 }} gap="3" alignItems="end">
              <SearchBar
                label={locale === 'hi' ? 'खोजें' : 'Search'}
                placeholder={
                  locale === 'hi'
                    ? 'नाम, लॉगिन आईडी या मोबाइल...'
                    : 'Search name, Login ID, mobile...'
                }
                value={search}
                onChange={(v) => {
                  setSearch(v);
                  setPage(1);
                }}
              />

              <SelectField
                name="filter-role"
                label={locale === 'hi' ? 'भूमिका फ़िल्टर' : 'Role Filter'}
                placeholder={locale === 'hi' ? 'सभी भूमिकाएं' : 'All Roles'}
                value={roleFilter}
                onChange={(v) => {
                  setRoleFilter(v);
                  setPage(1);
                }}
                options={Object.values(USER_ROLES)
                  .filter((r) => (roleSlug === 'grs' ? r === USER_ROLES.MATE : true))
                  .map((r) => ({
                    value: r,
                    label: ROLES_CONFIG[r].displayName[locale],
                  }))}
              />

              <SelectField
                name="filter-status"
                label={locale === 'hi' ? 'स्थिति फ़िल्टर' : 'Status Filter'}
                placeholder={locale === 'hi' ? 'सभी स्थितियां' : 'All Statuses'}
                value={statusFilter}
                onChange={(v) => {
                  setStatusFilter(v);
                  setPage(1);
                }}
                options={(Object.keys(STATUS_BADGE_MAP) as AccountStatus[]).map((st) => ({
                  value: st,
                  label: locale === 'hi' ? STATUS_BADGE_MAP[st].hi : STATUS_BADGE_MAP[st].en,
                }))}
              />

              <SelectField
                name="sort-users"
                label={locale === 'hi' ? 'क्रमबद्ध करें' : 'Sort By'}
                value={sortBy}
                onChange={setSortBy}
                options={[
                  { value: 'createdAt', label: locale === 'hi' ? 'नवीनतम पहले' : 'Newest First' },
                  { value: 'fullName', label: locale === 'hi' ? 'नाम (A-Z)' : 'Name (A-Z)' },
                  { value: 'loginId', label: locale === 'hi' ? 'लॉगिन आईडी' : 'Login ID' },
                  { value: 'status', label: locale === 'hi' ? 'स्थिति' : 'Status' },
                ]}
              />
            </SimpleGrid>
          </BaseCard>

          {usersQuery.isLoading || !mocksReady ? (
            <CardSkeleton count={3} />
          ) : usersQuery.isError ? (
            <ErrorState
              title={locale === 'hi' ? 'डेटा लोड त्रुटि' : 'Failed to load users'}
              description={locale === 'hi' ? 'कृपया पुनः प्रयास करें।' : 'Please retry or check your permissions.'}
              retryLabel={locale === 'hi' ? 'पुनः प्रयास करें' : 'Retry'}
              onRetry={() => void usersQuery.refetch()}
            />
          ) : usersList.length === 0 ? (
            <EmptyState
              title={
                locale === 'hi'
                  ? 'अभी कोई प्रबंधित उपयोगकर्ता नहीं है। "नया उपयोगकर्ता जोड़ें" से खाता बनाएं।'
                  : 'No managed users match the current filter. Use "Add New User" to provision an account.'
              }
            />
          ) : (
            <Stack gap="4">
              {/* Desktop Table */}
              <Box display={{ base: 'none', lg: 'block' }}>
                <BaseCard>
                  <Box overflowX="auto">
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr style={{ backgroundColor: '#EBF2F9', color: '#111827' }}>
                        <th style={{ textAlign: 'left', padding: '12px 14px', fontSize: '0.8125rem' }}>
                          {locale === 'hi' ? 'नाम व लॉगिन आईडी' : 'User & Login ID'}
                        </th>
                        <th style={{ textAlign: 'left', padding: '12px 14px', fontSize: '0.8125rem' }}>
                          {locale === 'hi' ? 'भूमिका / पंचायत' : 'Role & Panchayat'}
                        </th>
                        <th style={{ textAlign: 'left', padding: '12px 14px', fontSize: '0.8125rem' }}>
                          {locale === 'hi' ? 'मोबाइल' : 'Mobile'}
                        </th>
                        <th style={{ textAlign: 'left', padding: '12px 14px', fontSize: '0.8125rem' }}>
                          {locale === 'hi' ? 'स्थिति' : 'Status'}
                        </th>
                        <th style={{ textAlign: 'left', padding: '12px 14px', fontSize: '0.8125rem' }}>
                          {locale === 'hi' ? 'निर्माता व अंतिम लॉगिन' : 'Created By & Last Login'}
                        </th>
                        <th style={{ textAlign: 'right', padding: '12px 14px', fontSize: '0.8125rem' }}>
                          {locale === 'hi' ? 'कार्रवाई' : 'Actions'}
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {usersList.map((u) => {
                        const badge = STATUS_BADGE_MAP[u.status];
                        const canManage =
                          currentUser &&
                          canManageUserAccount(
                            {
                              id: currentUser.id,
                              role: currentUser.role,
                              panchayatId: currentUser.panchayatId ?? currentUser.villageId,
                            },
                            { id: u.id, role: u.role, panchayatId: u.panchayatId },
                          );
                        return (
                          <tr key={u.id} style={{ borderBottom: '1px solid #E7EDF3' }}>
                            <td style={{ padding: '12px 14px' }}>
                              <Text fontWeight="700" color="#111827">{u.fullName}</Text>
                              <Badge bg="#EBF2F9" color="#0F3D6E" borderRadius="full" px="2" fontSize="2xs" mt="0.5">
                                {u.loginId}
                              </Badge>
                            </td>
                            <td style={{ padding: '12px 14px' }}>
                              <Text fontSize="sm" fontWeight="600" color="#0F3D6E">
                                {ROLES_CONFIG[u.role].displayName[locale]}
                              </Text>
                              <Text fontSize="xs" color="#64748B">
                                {u.villageName} ({u.panchayatId})
                              </Text>
                            </td>
                            <td style={{ padding: '12px 14px', fontSize: '0.875rem', color: '#111827' }}>
                              {u.maskedMobile}
                            </td>
                            <td style={{ padding: '12px 14px' }}>
                              <Badge bg={badge.bg} color={badge.fg} borderRadius="full" px="2.5" py="0.5">
                                {locale === 'hi' ? badge.hi : badge.en}
                              </Badge>
                            </td>
                            <td style={{ padding: '12px 14px', fontSize: '0.75rem', color: '#64748B' }}>
                              <Text>{u.createdByName ?? '-'}</Text>
                              <Text>{u.lastLoginAt ? new Date(u.lastLoginAt).toLocaleDateString() : (locale === 'hi' ? 'कभी नहीं' : 'Never')}</Text>
                            </td>
                            <td style={{ padding: '12px 14px', textAlign: 'right' }}>
                              <HStack justifyContent="flex-end" gap="1.5" flexWrap="wrap">
                                <AppButton
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => setDetailUserId(u.id)}
                                  title={locale === 'hi' ? 'विवरण देखें' : 'View Details'}
                                >
                                  <LuEye size={15} />
                                </AppButton>

                                {canManage && u.status === 'PENDING_ACTIVATION' ? (
                                  <AppButton
                                    size="sm"
                                    variant="secondary"
                                    onClick={() => resendMutation.mutate(u.id)}
                                    title={locale === 'hi' ? 'निमंत्रण पुनः भेजें' : 'Resend Invitation'}
                                  >
                                    <LuMailCheck size={15} />
                                  </AppButton>
                                ) : null}

                                {canManage && u.status === 'ACTIVE' && u.id !== currentUser?.id ? (
                                  <AppButton
                                    size="sm"
                                    variant="outline"
                                    onClick={() => setConfirmAction({ type: 'DEACTIVATE', target: u })}
                                  >
                                    {locale === 'hi' ? 'निष्क्रिय' : 'Deactivate'}
                                  </AppButton>
                                ) : canManage && (u.status === 'INACTIVE' || u.status === 'SUSPENDED') ? (
                                  <AppButton
                                    size="sm"
                                    variant="primary"
                                    onClick={() => setConfirmAction({ type: 'ACTIVATE', target: u })}
                                  >
                                    {locale === 'hi' ? 'सक्रिय' : 'Activate'}
                                  </AppButton>
                                ) : null}

                                {canManage && u.status === 'ACTIVE' ? (
                                  <AppButton
                                    size="sm"
                                    variant="ghost"
                                    onClick={() => setConfirmAction({ type: 'RESET_PASSWORD', target: u })}
                                    title={locale === 'hi' ? 'पासवर्ड रीसेट' : 'Initiate Password Reset'}
                                  >
                                    <LuKeyRound size={15} />
                                  </AppButton>
                                ) : null}
                              </HStack>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </Box>
                </BaseCard>
              </Box>

              {/* Mobile / Tablet Responsive Cards */}
              <SimpleGrid columns={{ base: 1, md: 2 }} gap="3" display={{ base: 'grid', lg: 'none' }}>
                {usersList.map((u) => {
                  const badge = STATUS_BADGE_MAP[u.status];
                  const canManage =
                    currentUser &&
                    canManageUserAccount(
                      {
                        id: currentUser.id,
                        role: currentUser.role,
                        panchayatId: currentUser.panchayatId ?? currentUser.villageId,
                      },
                      { id: u.id, role: u.role, panchayatId: u.panchayatId },
                    );
                  return (
                    <BaseCard key={u.id}>
                      <Stack gap="2.5">
                        <Flex justifyContent="space-between" alignItems="flex-start" gap="2">
                          <Stack gap="0.5">
                            <Text fontWeight="700" color="#111827">{u.fullName}</Text>
                            <Badge bg="#EBF2F9" color="#0F3D6E" alignSelf="flex-start" borderRadius="full" px="2" fontSize="2xs">
                              {u.loginId}
                            </Badge>
                          </Stack>
                          <Badge bg={badge.bg} color={badge.fg} borderRadius="full" px="2.5" py="0.5">
                            {locale === 'hi' ? badge.hi : badge.en}
                          </Badge>
                        </Flex>

                        <Text fontSize="xs" color="#64748B">
                          {ROLES_CONFIG[u.role].displayName[locale]} • {u.villageName} • {u.maskedMobile}
                        </Text>

                        <HStack gap="2" flexWrap="wrap" pt="1">
                          <AppButton size="sm" variant="outline" onClick={() => setDetailUserId(u.id)}>
                            {locale === 'hi' ? 'विवरण' : 'Details'}
                          </AppButton>
                          {canManage && u.status === 'PENDING_ACTIVATION' ? (
                            <AppButton size="sm" variant="secondary" onClick={() => resendMutation.mutate(u.id)}>
                              {locale === 'hi' ? 'निमंत्रण भेजें' : 'Resend Invite'}
                            </AppButton>
                          ) : null}
                          {canManage && u.status === 'ACTIVE' && u.id !== currentUser?.id ? (
                            <AppButton
                              size="sm"
                              variant="outline"
                              startIcon={<LuPower size={14} />}
                              onClick={() => setConfirmAction({ type: 'DEACTIVATE', target: u })}
                            >
                              {locale === 'hi' ? 'निष्क्रिय' : 'Deactivate'}
                            </AppButton>
                          ) : null}
                        </HStack>
                      </Stack>
                    </BaseCard>
                  );
                })}
              </SimpleGrid>

              {pagination ? (
                <Pagination
                  page={pagination.page}
                  totalItems={pagination.totalItems}
                  pageSize={pagination.limit}
                  onPageChange={setPage}
                />
              ) : null}
            </Stack>
          )}
        </Stack>
      ) : activeTab === 'VERIFICATIONS' ? (
        <Stack gap="4">
          {verificationsQuery.isLoading ? (
            <CardSkeleton count={2} />
          ) : (verificationsQuery.data?.data.items ?? []).length === 0 ? (
            <EmptyState title={locale === 'hi' ? 'कोई लंबित व्यवसाय आवेदन नहीं है।' : 'No business verifications queued.'} />
          ) : (
            <SimpleGrid columns={{ base: 1, md: 2 }} gap="4">
              {(verificationsQuery.data?.data.items ?? []).map((biz) => (
                <BaseCard key={biz.id}>
                  <Stack gap="3">
                    <Flex justifyContent="space-between" alignItems="center" flexWrap="wrap" gap="2">
                      <Badge bg="#EBF2F9" color="#0F3D6E" borderRadius="full" px="2.5">
                        {biz.loginId}
                      </Badge>
                      <Badge
                        bg={
                          biz.status === 'APPROVED'
                            ? '#E4F6EB'
                            : biz.status === 'REJECTED'
                              ? '#FFE8EE'
                              : '#FFF1DE'
                        }
                        color={
                          biz.status === 'APPROVED'
                            ? '#138808'
                            : biz.status === 'REJECTED'
                              ? '#AE1633'
                              : '#924400'
                        }
                        borderRadius="full"
                        px="2.5"
                      >
                        {biz.status}
                      </Badge>
                    </Flex>

                    <Stack gap="0.5">
                      <Text fontWeight="700" color="#111827">{biz.businessName}</Text>
                      <Text fontSize="sm" color="#111827">
                        {biz.ownerName} • {biz.category} • {locale === 'hi' ? `वार्ड ${biz.wardNumber}` : `Ward ${biz.wardNumber}`}
                      </Text>
                      <Text fontSize="xs" color="#64748B">{biz.address}</Text>
                    </Stack>

                    {biz.rejectionReason ? (
                      <Text fontSize="xs" color="#AE1633">
                        {locale === 'hi' ? 'अस्वीकृति कारण:' : 'Rejection Reason:'} {biz.rejectionReason}
                      </Text>
                    ) : null}

                    {biz.status === 'PENDING_VERIFICATION' ? (
                      <HStack gap="2" pt="1">
                        <AppButton
                          size="sm"
                          variant="primary"
                          startIcon={<LuCircleCheck size={15} />}
                          loading={approveBizMutation.isPending}
                          onClick={() => approveBizMutation.mutate(biz.id)}
                        >
                          {locale === 'hi' ? 'सत्यापित व सक्रिय करें' : 'Approve & Activate'}
                        </AppButton>
                        <AppButton
                          size="sm"
                          variant="outline"
                          startIcon={<LuCircleX size={15} />}
                          onClick={() => setRejectTarget(biz)}
                        >
                          {locale === 'hi' ? 'अस्वीकृत करें' : 'Reject'}
                        </AppButton>
                      </HStack>
                    ) : null}
                  </Stack>
                </BaseCard>
              ))}
            </SimpleGrid>
          )}
        </Stack>
      ) : (
        <BaseCard>
          <Stack gap="3">
            <HStack gap="2">
              <LuShieldAlert size={18} color="#0F3D6E" />
              <Text fontWeight="700" color="#111827">
                {locale === 'hi' ? 'सुरक्षा एवं खाता गतिविधि ऑडिट लॉग' : 'Security & Account Activity Audit Logs'}
              </Text>
            </HStack>
            {logsQuery.isLoading ? (
              <CardSkeleton count={2} />
            ) : (logsQuery.data?.data.items ?? []).length === 0 ? (
              <EmptyState title={locale === 'hi' ? 'कोई ऑडिट लॉग नहीं मिला।' : 'No audit logs available.'} />
            ) : (
              <Stack gap="2">
                {(logsQuery.data?.data.items ?? []).map((log) => (
                  <Box key={log.id} p="3" borderRadius="12px" borderWidth="1px" borderColor="#E7EDF3" bg="#EBF2F9">
                    <Flex justifyContent="space-between" flexWrap="wrap" gap="2">
                      <HStack gap="2">
                        <Badge bg="#EBF2F9" color="#0F3D6E" fontSize="2xs">{log.action}</Badge>
                        <Badge
                          bg={log.result === 'SUCCESS' ? '#E4F6EB' : '#FFE8EE'}
                          color={log.result === 'SUCCESS' ? '#138808' : '#AE1633'}
                          fontSize="2xs"
                        >
                          {log.result}
                        </Badge>
                      </HStack>
                      <Text fontSize="xs" color="#64748B">
                        {new Date(log.timestamp).toLocaleString()}
                      </Text>
                    </Flex>
                    <Text fontSize="sm" color="#111827" mt="1">{log.details}</Text>
                    <Text fontSize="xs" color="#64748B">
                      {log.actorLoginId} • {log.panchayatId}
                    </Text>
                  </Box>
                ))}
              </Stack>
            )}
          </Stack>
        </BaseCard>
      )}

      {currentUser ? (
        <AddUserModal
          isOpen={addOpen}
          onClose={() => setAddOpen(false)}
          actor={{
            ...(currentUser as User),
            panchayatId: currentUser.panchayatId ?? currentUser.villageId ?? 'GP-001',
            villageName: currentUser.villageName ?? 'Umarwada',
          }}
          panchayats={panchayatsQuery.data?.data.items ?? []}
          existingUsers={usersList}
        />
      ) : null}

      <UserDetailModal
        userId={detailUserId}
        initialUser={detailUserId ? usersList.find((u) => u.id === detailUserId) ?? null : null}
        canView={(() => {
          const target = detailUserId ? usersList.find((u) => u.id === detailUserId) : null;
          if (!currentUser || !target) return false;
          return canViewUserAccount(
            {
              id: currentUser.id,
              role: currentUser.role,
              panchayatId: currentUser.panchayatId ?? currentUser.villageId,
            },
            { id: target.id, role: target.role, panchayatId: target.panchayatId },
          );
        })()}
        canEdit={(() => {
          const target = detailUserId ? usersList.find((u) => u.id === detailUserId) : null;
          if (!currentUser || !target) return false;
          return canManageUserAccount(
            {
              id: currentUser.id,
              role: currentUser.role,
              panchayatId: currentUser.panchayatId ?? currentUser.villageId,
            },
            { id: target.id, role: target.role, panchayatId: target.panchayatId },
          );
        })()}
        onClose={() => setDetailUserId(null)}
      />

      <ConfirmDialog
        open={Boolean(confirmAction)}
        onOpenChange={(open) => {
          if (!open) setConfirmAction(null);
        }}
        title={
          confirmAction?.type === 'DEACTIVATE'
            ? locale === 'hi'
              ? 'खाता निष्क्रिय करें?'
              : 'Deactivate Account?'
            : confirmAction?.type === 'ACTIVATE'
              ? locale === 'hi'
                ? 'खाता पुनः सक्रिय करें?'
                : 'Reactivate Account?'
              : locale === 'hi'
                ? 'पासवर्ड रीसेट प्रारंभ करें?'
                : 'Initiate Password Reset?'
        }
        description={
          confirmAction
            ? `${confirmAction.target.fullName} (${confirmAction.target.loginId})`
            : ''
        }
        confirmLabel={locale === 'hi' ? 'पुष्टि करें' : 'Confirm'}
        cancelLabel={locale === 'hi' ? 'रद्द करें' : 'Cancel'}
        danger={confirmAction?.type === 'DEACTIVATE'}
        onConfirm={() => {
          if (!confirmAction) return;
          if (confirmAction.type === 'DEACTIVATE') {
            statusMutation.mutate({ targetId: confirmAction.target.id, status: 'INACTIVE' });
          } else if (confirmAction.type === 'ACTIVATE') {
            statusMutation.mutate({ targetId: confirmAction.target.id, status: 'ACTIVE' });
          } else {
            resetPwdMutation.mutate(confirmAction.target.id);
          }
        }}
      />

      {rejectTarget ? (
        <Box
          position="fixed"
          inset="0"
          zIndex={1400}
          bg="#10294B52"
          display="flex"
          alignItems="center"
          justifyContent="center"
          p="4"
        >
          <Box maxW="460px" w="full">
          <BaseCard>
            <Stack gap="3.5">
              <Text fontWeight="700" color="#111827">
                {locale === 'hi' ? 'व्यवसाय अस्वीकृति का कारण' : 'Reject Business Registration'}
              </Text>
              <Text fontSize="sm" color="#64748B">{rejectTarget.businessName}</Text>
              <TextField
                name="reject-reason"
                label={locale === 'hi' ? 'कारण लिखें (अनिवार्य)' : 'Rejection Reason (Required)'}
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                required
              />
              <HStack justifyContent="flex-end" gap="2">
                <AppButton size="sm" variant="outline" onClick={() => setRejectTarget(null)}>
                  {locale === 'hi' ? 'रद्द करें' : 'Cancel'}
                </AppButton>
                <AppButton
                  size="sm"
                  variant="danger"
                  disabled={rejectReason.trim().length < 3}
                  loading={rejectBizMutation.isPending}
                  onClick={() =>
                    rejectBizMutation.mutate({ id: rejectTarget.id, reason: rejectReason.trim() })
                  }
                >
                  {locale === 'hi' ? 'अस्वीकृत करें' : 'Confirm Reject'}
                </AppButton>
              </HStack>
            </Stack>
          </BaseCard>
          </Box>
        </Box>
      ) : null}
    </Stack>
  );
}
