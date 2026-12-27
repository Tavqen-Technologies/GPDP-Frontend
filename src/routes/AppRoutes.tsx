import { lazy, Suspense, useLayoutEffect, type ComponentType } from 'react';
import { Navigate, Route, Routes, useLocation, useParams, useSearchParams } from 'react-router-dom';
import { GPDPBrandLoader } from '@/components/common/GPDPBrandLoader';
import { resetAllScrollTargets } from '@/components/common/ScrollToTop';
import { NotFoundView } from '@/components/common/not-found-view';
import { AuthLayout, CitizenLayout } from '@/components/layouts';
import { environment } from '@/config/environment';
import { ROUTES } from '@/config/routes.config';
import { CitizenPageShell } from '@/features/citizen-shared';
import { RolePortalLayout } from '@/features/portals/components/RolePortalLayout';
import { RoleRouteGuard } from '@/features/portals/components/RoleRouteGuard';
import type { PortalRoleSlug } from '@/features/portals/types';
import { SarpanchProtectedPage } from '@/features/sarpanch/components/SarpanchPageShell';

function lazyNamed<TProps extends Record<string, unknown>>(
  loader: () => Promise<Record<string, unknown>>,
  exportName: string,
) {
  return lazy(async () => {
    const mod = await loader();
    return { default: mod[exportName] as ComponentType<TProps> };
  });
}

// Citizen Portal views
const CitizenHomepageView = lazyNamed(() => import('@/features/dashboard'), 'CitizenHomepageView');
const AllCitizenServicesView = lazyNamed(
  () => import('@/features/local-services'),
  'AllCitizenServicesView',
);
const MyComplaintsView = lazyNamed(() => import('@/features/complaints'), 'MyComplaintsView');
const ComplaintRegistrationView = lazyNamed(
  () => import('@/features/complaints'),
  'ComplaintRegistrationView',
);
const ComplaintDetailView = lazyNamed<{ complaintId: string }>(
  () => import('@/features/complaints'),
  'ComplaintDetailView',
);
const ComplaintReceiptView = lazyNamed<{ complaintId: string }>(
  () => import('@/features/complaints'),
  'ComplaintReceiptView',
);
const DocumentLibraryView = lazyNamed(
  () => import('@/features/documents/components/DocumentLibraryView'),
  'DocumentLibraryView',
);
const FacilitiesDirectoryView = lazyNamed(
  () => import('@/features/facilities/components/FacilitiesDirectoryView'),
  'FacilitiesDirectoryView',
);
const CitizenFeedbackView = lazyNamed(
  () => import('@/features/feedback/components/CitizenFeedbackView'),
  'CitizenFeedbackView',
);
const GramSabhaListView = lazyNamed(() => import('@/features/gram-sabha'), 'GramSabhaListView');
const GramSabhaDecisionsView = lazyNamed(
  () => import('@/features/gram-sabha'),
  'GramSabhaDecisionsView',
);
const GramSabhaDetailView = lazyNamed<{ meetingId: string }>(
  () => import('@/features/gram-sabha'),
  'GramSabhaDetailView',
);
const GramSabhaSuggestionView = lazyNamed<{ meetingId: string }>(
  () => import('@/features/gram-sabha'),
  'GramSabhaSuggestionView',
);
const LocalServicesDirectoryView = lazyNamed(
  () => import('@/features/local-services'),
  'LocalServicesDirectoryView',
);
const LocalServiceDetailView = lazyNamed<{ serviceId: string }>(
  () => import('@/features/local-services'),
  'LocalServiceDetailView',
);
const MembersDirectoryView = lazyNamed(() => import('@/features/members'), 'MembersDirectoryView');
const MemberDetailView = lazyNamed<{ memberId: string }>(
  () => import('@/features/members'),
  'MemberDetailView',
);
const NoticeListView = lazyNamed(() => import('@/features/notices'), 'NoticeListView');
const NoticeDetailView = lazyNamed<{ noticeId: string }>(
  () => import('@/features/notices'),
  'NoticeDetailView',
);
const NotificationCenterView = lazyNamed(
  () => import('@/features/notifications'),
  'NotificationCenterView',
);
const CitizenPreferencesView = lazyNamed(
  () => import('@/features/profile'),
  'CitizenPreferencesView',
);
const CitizenProfileView = lazyNamed(() => import('@/features/profile'), 'CitizenProfileView');
const CitizenEditProfileView = lazyNamed(
  () => import('@/features/profile'),
  'CitizenEditProfileView',
);
const ProjectListView = lazyNamed(() => import('@/features/projects'), 'ProjectListView');
const ProjectDetailView = lazyNamed<{ projectId: string }>(
  () => import('@/features/projects'),
  'ProjectDetailView',
);
const SchemeListView = lazyNamed(() => import('@/features/schemes'), 'SchemeListView');
const SchemeDetailView = lazyNamed<{ schemeId: string }>(
  () => import('@/features/schemes'),
  'SchemeDetailView',
);
const TransparencyView = lazyNamed(
  () => import('@/features/transparency/components/TransparencyView'),
  'TransparencyView',
);
const VillageProfileView = lazyNamed(() => import('@/features/village-profile'), 'VillageProfileView');

// Authentication views
const AccessPendingView = lazyNamed(
  () => import('@/features/auth/components/AccessPendingView'),
  'AccessPendingView',
);
const ActivateAccountView = lazyNamed<{ initialLoginId?: string }>(
  () => import('@/features/auth/components/RecoveryAndActivationViews'),
  'ActivateAccountView',
);
const AdminSignInForm = lazyNamed(
  () => import('@/features/auth/components/AdminSignInForm'),
  'AdminSignInForm',
);
const AuthStatusCard = lazyNamed<{ variant: 'access-denied' | 'session-expired' | 'unauthorized' }>(
  () => import('@/features/auth/components/AuthStatusCard'),
  'AuthStatusCard',
);
const CompleteProfileForm = lazyNamed(
  () => import('@/features/auth/components/CompleteProfileForm'),
  'CompleteProfileForm',
);
const ForgotPasswordView = lazyNamed(
  () => import('@/features/auth/components/RecoveryAndActivationViews'),
  'ForgotPasswordView',
);
const EntryGateRedirect = lazyNamed(
  () => import('@/features/auth/components/EntryGateRedirect'),
  'EntryGateRedirect',
);
const LanguageSelectionView = lazyNamed(
  () => import('@/features/auth/components/LanguageSelectionView'),
  'LanguageSelectionView',
);
const UserTypeSelectionView = lazyNamed(
  () => import('@/features/auth/components/UserTypeSelectionView'),
  'UserTypeSelectionView',
);
const CitizenLoginView = lazyNamed(
  () => import('@/features/auth/components/CitizenLoginView'),
  'CitizenLoginView',
);
const OfficialLoginView = lazyNamed(
  () => import('@/features/auth/components/OfficialLoginView'),
  'OfficialLoginView',
);
const RegistrationFlow = lazyNamed(
  () => import('@/features/auth/components/RegistrationFlow'),
  'RegistrationFlow',
);
const ResetPasswordView = lazyNamed<{ initialIdentifier?: string }>(
  () => import('@/features/auth/components/RecoveryAndActivationViews'),
  'ResetPasswordView',
);

// Sarpanch views
const SarpanchDashboardView = lazyNamed(
  () => import('@/features/sarpanch/components/SarpanchDashboardView'),
  'SarpanchDashboardView',
);
const SarpanchApprovalsListView = lazyNamed(
  () => import('@/features/sarpanch/components/SarpanchApprovalsView'),
  'SarpanchApprovalsListView',
);
const SarpanchApprovalDetailView = lazyNamed<{ id: string }>(
  () => import('@/features/sarpanch/components/SarpanchApprovalsView'),
  'SarpanchApprovalDetailView',
);
const SarpanchBudgetOverviewView = lazyNamed(
  () => import('@/features/sarpanch/components/SarpanchBudgetView'),
  'SarpanchBudgetOverviewView',
);
const SarpanchBudgetReconciliationView = lazyNamed<{ initialId?: string }>(
  () => import('@/features/sarpanch/components/SarpanchBudgetView'),
  'SarpanchBudgetReconciliationView',
);
const SarpanchComplaintsListView = lazyNamed(
  () => import('@/features/sarpanch/components/SarpanchComplaintsView'),
  'SarpanchComplaintsListView',
);
const SarpanchComplaintDetailView = lazyNamed<{ id: string }>(
  () => import('@/features/sarpanch/components/SarpanchComplaintsView'),
  'SarpanchComplaintDetailView',
);
const SarpanchGramSabhaMeetingsView = lazyNamed(
  () => import('@/features/sarpanch/components/SarpanchGramSabhaView'),
  'SarpanchGramSabhaMeetingsView',
);
const SarpanchGramSabhaDetailView = lazyNamed<{ id: string }>(
  () => import('@/features/sarpanch/components/SarpanchGramSabhaView'),
  'SarpanchGramSabhaDetailView',
);
const SarpanchGramSabhaAgendaView = lazyNamed<{ id: string }>(
  () => import('@/features/sarpanch/components/SarpanchGramSabhaView'),
  'SarpanchGramSabhaAgendaView',
);
const SarpanchGramSabhaMinutesView = lazyNamed<{ id: string }>(
  () => import('@/features/sarpanch/components/SarpanchGramSabhaView'),
  'SarpanchGramSabhaMinutesView',
);
const SarpanchNoticesListView = lazyNamed(
  () => import('@/features/sarpanch/components/SarpanchNoticesView'),
  'SarpanchNoticesListView',
);
const SarpanchNoticeDetailView = lazyNamed<{ id: string }>(
  () => import('@/features/sarpanch/components/SarpanchNoticesView'),
  'SarpanchNoticeDetailView',
);
const SarpanchNotificationsView = lazyNamed(
  () => import('@/features/sarpanch/components/SarpanchNotificationsView'),
  'SarpanchNotificationsView',
);
const SarpanchProfileView = lazyNamed(
  () => import('@/features/sarpanch/components/SarpanchProfileView'),
  'SarpanchProfileView',
);
const SarpanchProjectsListView = lazyNamed(
  () => import('@/features/sarpanch/components/SarpanchProjectsView'),
  'SarpanchProjectsListView',
);
const SarpanchProjectDetailView = lazyNamed<{ id: string }>(
  () => import('@/features/sarpanch/components/SarpanchProjectsView'),
  'SarpanchProjectDetailView',
);
const SarpanchReportsView = lazyNamed(
  () => import('@/features/sarpanch/components/SarpanchReportsView'),
  'SarpanchReportsView',
);
const SarpanchWardsView = lazyNamed<{ initialWard?: string }>(
  () => import('@/features/sarpanch/components/SarpanchWardsView'),
  'SarpanchWardsView',
);
const SarpanchLoginView = lazyNamed(
  () => import('@/features/sarpanch/components/SarpanchAuthViews'),
  'SarpanchLoginView',
);
const SarpanchVerifyOtpView = lazyNamed(
  () => import('@/features/sarpanch/components/SarpanchAuthViews'),
  'SarpanchVerifyOtpView',
);
const SarpanchSelectRoleView = lazyNamed(
  () => import('@/features/sarpanch/components/SarpanchAuthViews'),
  'SarpanchSelectRoleView',
);
const SarpanchPendingView = lazyNamed(
  () => import('@/features/sarpanch/components/SarpanchAuthViews'),
  'SarpanchPendingView',
);
const SarpanchAccessDeniedView = lazyNamed(
  () => import('@/features/sarpanch/components/SarpanchAuthViews'),
  'SarpanchAccessDeniedView',
);

// Shared 9-Role Portal & User Management views
const DemoPortalView = lazyNamed(
  () => import('@/features/portals/components/DemoPortalView'),
  'DemoPortalView',
);
const RoleLoginView = lazyNamed<{ roleSlug: PortalRoleSlug }>(
  () => import('@/features/portals/components/RoleAuthViews'),
  'RoleLoginView',
);
const RoleVerifyOtpView = lazyNamed<{ roleSlug: PortalRoleSlug }>(
  () => import('@/features/portals/components/RoleAuthViews'),
  'RoleVerifyOtpView',
);
const RoleSelectRoleView = lazyNamed<{ roleSlug: PortalRoleSlug }>(
  () => import('@/features/portals/components/RoleAuthViews'),
  'RoleSelectRoleView',
);
const RolePendingVerificationView = lazyNamed<{ roleSlug: PortalRoleSlug }>(
  () => import('@/features/portals/components/RoleAuthViews'),
  'RolePendingVerificationView',
);
const RoleAccessDeniedView = lazyNamed<{ roleSlug: PortalRoleSlug }>(
  () => import('@/features/portals/components/RoleAuthViews'),
  'RoleAccessDeniedView',
);
const RoleDashboardView = lazyNamed<{ roleSlug: PortalRoleSlug }>(
  () => import('@/features/portals/components/RoleDashboardView'),
  'RoleDashboardView',
);
const RoleModuleView = lazyNamed<{ roleSlug: PortalRoleSlug; moduleSlug: string }>(
  () => import('@/features/portals/components/RoleModuleView'),
  'RoleModuleView',
);
const RoleRecordDetailView = lazyNamed<{ roleSlug: PortalRoleSlug; moduleSlug: string; id: string }>(
  () => import('@/features/portals/components/RoleRecordDetailView'),
  'RoleRecordDetailView',
);
const RoleNotificationsView = lazyNamed<{ roleSlug: PortalRoleSlug }>(
  () => import('@/features/portals/components/RoleUtilityViews'),
  'RoleNotificationsView',
);
const RoleProfileView = lazyNamed<{ roleSlug: PortalRoleSlug }>(
  () => import('@/features/portals/components/RoleUtilityViews'),
  'RoleProfileView',
);
const RoleSettingsView = lazyNamed<{ roleSlug: PortalRoleSlug }>(
  () => import('@/features/portals/components/RoleUtilityViews'),
  'RoleSettingsView',
);
const UserManagementModule = lazyNamed<{ roleSlug: 'sarpanch' | 'sachiv' | 'grs' | 'admin' }>(
  () => import('@/features/user-management'),
  'UserManagementModule',
);
const PanchayatManagementView = lazyNamed(
  () => import('@/features/user-management'),
  'PanchayatManagementView',
);
const LabourManagementView = lazyNamed<{ portalLabel: { hi: string; en: string } }>(
  () => import('@/features/workforce/components/LabourManagementView'),
  'LabourManagementView',
);
const AttendanceHistoryAndReviewView = lazyNamed<{
  portalLabel: { hi: string; en: string };
  heading?: { hi: string; en: string };
}>(
  () => import('@/features/workforce/components/AttendanceHistoryAndReviewView'),
  'AttendanceHistoryAndReviewView',
);
const LabourDocumentsView = lazyNamed<{ portalLabel: { hi: string; en: string } }>(
  () => import('@/features/workforce/components/LabourDocumentsView'),
  'LabourDocumentsView',
);
const DailyWorkReportsView = lazyNamed<{ portalLabel: { hi: string; en: string } }>(
  () => import('@/features/workforce/components/DailyWorkReportsView'),
  'DailyWorkReportsView',
);
const WorksitesListView = lazyNamed<{
  portalLabel: { hi: string; en: string };
  title?: { hi: string; en: string };
}>(
  () => import('@/features/workforce/components/WorksitesListView'),
  'WorksitesListView',
);

// Dev-only previews
const DesignSystemPreview = lazyNamed(
  () => import('@/components/common/design-system-preview'),
  'DesignSystemPreview',
);
const ComponentShowcase = lazyNamed(
  () => import('@/components/common/component-showcase'),
  'ComponentShowcase',
);
const LayoutPreview = lazyNamed(
  () => import('@/components/common/layout-preview'),
  'LayoutPreview',
);

function LegacyCitizenRedirect() {
  const { pathname, search } = useLocation();
  if (pathname === '/citizen' || pathname === '/citizen/') {
    return <Navigate to={`${ROUTES.CITIZEN.DASHBOARD}${search}`} replace />;
  }
  const stripped = pathname.replace(/^\/citizen(?=\/|$)/, '') || ROUTES.CITIZEN.DASHBOARD;
  return <Navigate to={`${stripped}${search}`} replace />;
}

function ParamComplaintDetail() {
  const { id = '' } = useParams();
  return <ComplaintDetailView complaintId={id} />;
}

function ParamComplaintReceipt() {
  const { id = '' } = useParams();
  return <ComplaintReceiptView complaintId={id} />;
}

function ParamGramSabhaDetail() {
  const { id = '' } = useParams();
  return <GramSabhaDetailView meetingId={id} />;
}

function ParamGramSabhaSuggestion() {
  const { id = '' } = useParams();
  return <GramSabhaSuggestionView meetingId={id} />;
}

function ParamLocalServiceDetail() {
  const { id = '' } = useParams();
  return <LocalServiceDetailView serviceId={id} />;
}

function ParamMemberDetail() {
  const { id = '' } = useParams();
  return <MemberDetailView memberId={id} />;
}

function ParamNoticeDetail() {
  const { id = '' } = useParams();
  return <NoticeDetailView noticeId={id} />;
}

function ParamProjectDetail() {
  const { id = '' } = useParams();
  return <ProjectDetailView projectId={id} />;
}

function ParamSchemeDetail() {
  const { id = '' } = useParams();
  return <SchemeDetailView schemeId={id} />;
}

function ActivateAccountRoute() {
  const [searchParams] = useSearchParams();
  return <ActivateAccountView initialLoginId={searchParams.get('loginId') ?? ''} />;
}

function ResetPasswordRoute() {
  const [searchParams] = useSearchParams();
  return <ResetPasswordView initialIdentifier={searchParams.get('identifier') ?? ''} />;
}

function ParamSarpanchDetail({
  View,
}: {
  View: ComponentType<{ id: string }>;
}) {
  const { id = '' } = useParams();
  return <View id={id} />;
}

function SarpanchBudgetReconciliationRoute() {
  const [searchParams] = useSearchParams();
  return <SarpanchBudgetReconciliationView initialId={searchParams.get('id') ?? 'WB-04'} />;
}

function ParamSarpanchWard() {
  const { id = '04' } = useParams();
  return <SarpanchWardsView initialWard={id} />;
}

function RoleDetailRoute({
  roleSlug,
  moduleSlug,
}: {
  roleSlug: PortalRoleSlug;
  moduleSlug: string;
}) {
  const { id = '' } = useParams();
  return <RoleRecordDetailView roleSlug={roleSlug} moduleSlug={moduleSlug} id={id} />;
}

interface PortalModuleRouteDef {
  path: string;
  moduleSlug: string;
  list?: boolean;
}

interface PortalConfigDef {
  roleSlug: PortalRoleSlug;
  usersManagement?: boolean;
  isAdmin?: boolean;
  modules: PortalModuleRouteDef[];
}

const PORTAL_ROUTE_CONFIGS: readonly PortalConfigDef[] = [
  {
    roleSlug: 'up-sarpanch',
    modules: [
      { path: 'tasks', moduleSlug: 'tasks', list: true },
      { path: 'visits', moduleSlug: 'visits', list: true },
      { path: 'ward-issues', moduleSlug: 'ward-issues', list: true },
      { path: 'gram-sabha', moduleSlug: 'gram-sabha', list: true },
      { path: 'documents', moduleSlug: 'documents', list: true },
      { path: 'follow-ups', moduleSlug: 'follow-ups', list: true },
      { path: 'reports', moduleSlug: 'reports', list: true },
    ],
  },
  {
    roleSlug: 'sachiv',
    usersManagement: true,
    modules: [
      { path: 'notices', moduleSlug: 'notices', list: true },
      { path: 'gram-sabha', moduleSlug: 'gram-sabha', list: true },
      { path: 'complaints', moduleSlug: 'complaints', list: true },
      { path: 'citizens', moduleSlug: 'citizens', list: true },
      { path: 'projects', moduleSlug: 'projects', list: true },
      { path: 'schemes', moduleSlug: 'schemes', list: true },
      { path: 'services', moduleSlug: 'services', list: true },
      { path: 'labours', moduleSlug: 'labours', list: true },
      { path: 'attendance', moduleSlug: 'attendance', list: true },
      { path: 'labour-documents', moduleSlug: 'labour-documents', list: true },
      { path: 'work-reports', moduleSlug: 'work-reports', list: true },
      { path: 'reports', moduleSlug: 'reports', list: true },
    ],
  },
  {
    roleSlug: 'sahayak-sachiv',
    modules: [
      { path: 'data-entry', moduleSlug: 'data-entry', list: true },
      { path: 'applications', moduleSlug: 'applications', list: true },
      { path: 'documents', moduleSlug: 'documents', list: true },
      { path: 'notices', moduleSlug: 'notices', list: true },
      { path: 'meetings', moduleSlug: 'meetings', list: true },
      { path: 'projects', moduleSlug: 'projects', list: true },
      { path: 'revisions', moduleSlug: 'revisions', list: true },
      { path: 'summary', moduleSlug: 'summary', list: true },
    ],
  },
  {
    roleSlug: 'panch',
    modules: [
      { path: 'ward', moduleSlug: 'ward', list: true },
      { path: 'complaints', moduleSlug: 'complaints', list: true },
      { path: 'proposals', moduleSlug: 'proposals', list: true },
      { path: 'gram-sabha', moduleSlug: 'gram-sabha', list: true },
      { path: 'projects', moduleSlug: 'projects', list: true },
      { path: 'notices', moduleSlug: 'notices', list: true },
      { path: 'tasks', moduleSlug: 'tasks', list: true },
      { path: 'follow-ups', moduleSlug: 'follow-ups', list: true },
    ],
  },
  {
    roleSlug: 'kotwar',
    modules: [
      { path: 'assignments', moduleSlug: 'assignments', list: true },
      { path: 'deliveries', moduleSlug: 'deliveries', list: true },
      { path: 'announcements', moduleSlug: 'announcements', list: true },
      { path: 'reminders', moduleSlug: 'reminders', list: true },
      { path: 'routes', moduleSlug: 'routes', list: true },
      { path: 'evidence', moduleSlug: 'evidence', list: true },
      { path: 'missed-visits', moduleSlug: 'missed-visits', list: true },
      { path: 'reports', moduleSlug: 'reports', list: true },
    ],
  },
  {
    roleSlug: 'grs',
    usersManagement: true,
    modules: [
      { path: 'requests', moduleSlug: 'requests', list: true },
      { path: 'labours', moduleSlug: 'labours', list: true },
      { path: 'workers', moduleSlug: 'workers', list: true },
      { path: 'allocation', moduleSlug: 'allocation', list: true },
      { path: 'attendance', moduleSlug: 'attendance', list: true },
      { path: 'attendance/verification', moduleSlug: 'attendance-verification', list: true },
      { path: 'documents', moduleSlug: 'documents', list: true },
      { path: 'work-reports', moduleSlug: 'work-reports', list: true },
      { path: 'progress', moduleSlug: 'progress', list: true },
      { path: 'issues', moduleSlug: 'issues', list: true },
      { path: 'corrections', moduleSlug: 'corrections', list: true },
      { path: 'reports', moduleSlug: 'reports', list: true },
    ],
  },
  {
    roleSlug: 'mate',
    modules: [
      { path: 'works', moduleSlug: 'works', list: true },
      { path: 'assignments', moduleSlug: 'assignments', list: true },
      { path: 'labours', moduleSlug: 'labours', list: true },
      { path: 'workers', moduleSlug: 'workers', list: true },
      { path: 'attendance', moduleSlug: 'attendance', list: true },
      { path: 'attendance/history', moduleSlug: 'attendance-history', list: true },
      { path: 'documents', moduleSlug: 'documents', list: true },
      { path: 'work-reports', moduleSlug: 'work-reports', list: true },
      { path: 'progress', moduleSlug: 'progress', list: true },
      { path: 'worksite-photos', moduleSlug: 'worksite-photos', list: true },
      { path: 'evidence', moduleSlug: 'evidence', list: true },
      { path: 'issues', moduleSlug: 'issues', list: true },
      { path: 'corrections', moduleSlug: 'corrections', list: true },
      { path: 'summary', moduleSlug: 'summary', list: true },
    ],
  },
  {
    roleSlug: 'business',
    modules: [
      { path: 'register', moduleSlug: 'register', list: true },
      { path: 'listings', moduleSlug: 'listings', list: true },
      { path: 'hours', moduleSlug: 'hours', list: true },
      { path: 'verification', moduleSlug: 'verification', list: true },
      { path: 'public-profile', moduleSlug: 'public-profile', list: true },
      { path: 'updates', moduleSlug: 'updates', list: true },
      { path: 'availability', moduleSlug: 'availability', list: true },
    ],
  },
  {
    roleSlug: 'admin',
    usersManagement: true,
    isAdmin: true,
    modules: [
      { path: 'users', moduleSlug: 'users', list: false },
      { path: 'accounts', moduleSlug: 'users', list: true },
      { path: 'roles', moduleSlug: 'roles', list: true },
      { path: 'villages', moduleSlug: 'villages', list: true },
      { path: 'village-settings', moduleSlug: 'villages', list: true },
      { path: 'modules', moduleSlug: 'modules', list: true },
      { path: 'support', moduleSlug: 'support', list: true },
      { path: 'tickets', moduleSlug: 'support', list: true },
      { path: 'audit-logs', moduleSlug: 'audit-logs', list: true },
      { path: 'access-review', moduleSlug: 'access-review', list: true },
    ],
  },
];

function RouteSuspenseFallback() {
  useLayoutEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && !window.location.hash) {
        resetAllScrollTargets();
        window.requestAnimationFrame(() => resetAllScrollTargets());
      }
    };
  }, []);
  return <GPDPBrandLoader fullScreen />;
}

export function AppRoutes() {
  return (
    <Suspense fallback={<RouteSuspenseFallback />}>
      <Routes>
        {/* Root Entry Gate: Language Selection -> User Type Selection -> Login -> Authorized Dashboard */}
        <Route path="/" element={<EntryGateRedirect />} />

        {/* Citizen Portal (Authenticated Citizen Dashboard + Sub-Modules inside CitizenLayout) */}
        <Route element={<CitizenLayout />}>
          {/* Guarded Citizen Pages (including /citizen/dashboard) */}
          <Route element={<CitizenPageShell />}>
            <Route path="/citizen/dashboard" element={<CitizenHomepageView />} />
            <Route path="/complaints" element={<MyComplaintsView />} />
            <Route path="/complaints/new" element={<ComplaintRegistrationView />} />
            <Route path="/complaints/:id" element={<ParamComplaintDetail />} />
            <Route path="/complaints/:id/receipt" element={<ParamComplaintReceipt />} />
            <Route path="/feedback" element={<CitizenFeedbackView />} />
            <Route path="/gram-sabha/:id/suggestion" element={<ParamGramSabhaSuggestion />} />
            <Route path="/notifications" element={<NotificationCenterView />} />
            <Route path="/preferences" element={<CitizenPreferencesView />} />
            <Route path="/profile" element={<CitizenProfileView />} />
            <Route path="/profile/edit" element={<CitizenEditProfileView />} />
          </Route>

          <Route path="/services" element={<AllCitizenServicesView />} />
          <Route path="/documents" element={<DocumentLibraryView />} />
          <Route path="/facilities" element={<FacilitiesDirectoryView />} />
          <Route path="/gram-sabha" element={<GramSabhaListView />} />
          <Route path="/gram-sabha/decisions" element={<GramSabhaDecisionsView />} />
          <Route path="/gram-sabha/:id" element={<ParamGramSabhaDetail />} />
          <Route path="/local-services" element={<LocalServicesDirectoryView />} />
          <Route path="/local-services/:id" element={<ParamLocalServiceDetail />} />
          <Route path="/members" element={<MembersDirectoryView />} />
          <Route path="/members/:id" element={<ParamMemberDetail />} />
          <Route path="/notices" element={<NoticeListView />} />
          <Route path="/notices/:id" element={<ParamNoticeDetail />} />
          <Route path="/projects" element={<ProjectListView />} />
          <Route path="/projects/:id" element={<ParamProjectDetail />} />
          <Route path="/schemes" element={<SchemeListView />} />
          <Route path="/schemes/:id" element={<ParamSchemeDetail />} />
          <Route path="/transparency" element={<TransparencyView />} />
          <Route path="/village-profile" element={<VillageProfileView />} />
        </Route>

        {/* Legacy /citizen Redirects */}
        <Route path="/citizen" element={<Navigate to={ROUTES.CITIZEN.DASHBOARD} replace />} />
        <Route path="/citizen/*" element={<LegacyCitizenRedirect />} />

        {/* Centralized Authentication & Entry Flow Routes */}
        <Route element={<AuthLayout />}>
          <Route path="/language" element={<LanguageSelectionView />} />
          <Route path="/login" element={<UserTypeSelectionView />} />
          <Route path="/login/citizen" element={<CitizenLoginView />} />
          <Route path="/login/official" element={<OfficialLoginView />} />
          <Route path="/register" element={<RegistrationFlow />} />
          <Route path="/verify-otp" element={<CitizenLoginView />} />
          <Route path="/forgot-password" element={<ForgotPasswordView />} />
          <Route path="/reset-password" element={<ResetPasswordRoute />} />
          <Route path="/activate-account" element={<ActivateAccountRoute />} />
          <Route path="/complete-profile" element={<CompleteProfileForm />} />
          <Route path="/access-pending" element={<AccessPendingView />} />
          <Route path="/admin-login" element={<AdminSignInForm />} />
          <Route path="/invitation" element={<Navigate to={ROUTES.AUTH.LOGIN} replace />} />
        </Route>

        {/* Auth Status & Demo */}
        <Route path="/access-denied" element={<AuthStatusCard variant="access-denied" />} />
        <Route path="/session-expired" element={<AuthStatusCard variant="session-expired" />} />
        <Route path="/unauthorized" element={<AuthStatusCard variant="unauthorized" />} />
        <Route path="/demo" element={<DemoPortalView />} />

        {/* Sarpanch Compatibility Spelling Redirect */}
        <Route path="/sarpuch" element={<Navigate to={ROUTES.SARPANCH.ROOT} replace />} />

        {/* Sarpanch Portal (Custom Dashboard & Modules) */}
        <Route path="/sarpanch">
          <Route index element={<SarpanchLoginView />} />
          <Route path="verify-otp" element={<SarpanchVerifyOtpView />} />
          <Route path="select-role" element={<SarpanchSelectRoleView />} />
          <Route path="pending-verification" element={<SarpanchPendingView />} />
          <Route path="access-denied" element={<SarpanchAccessDeniedView />} />

          <Route element={<SarpanchProtectedPage />}>
            <Route path="dashboard" element={<SarpanchDashboardView />} />
            <Route path="approvals" element={<SarpanchApprovalsListView />} />
            <Route
              path="approvals/:id"
              element={<ParamSarpanchDetail View={SarpanchApprovalDetailView} />}
            />
            <Route path="budget" element={<SarpanchBudgetOverviewView />} />
            <Route path="budget/reconciliation" element={<SarpanchBudgetReconciliationRoute />} />
            <Route path="complaints" element={<SarpanchComplaintsListView />} />
            <Route
              path="complaints/:id"
              element={<ParamSarpanchDetail View={SarpanchComplaintDetailView} />}
            />
            <Route path="gram-sabha" element={<SarpanchGramSabhaMeetingsView />} />
            <Route
              path="gram-sabha/:id"
              element={<ParamSarpanchDetail View={SarpanchGramSabhaDetailView} />}
            />
            <Route
              path="gram-sabha/:id/agenda"
              element={<ParamSarpanchDetail View={SarpanchGramSabhaAgendaView} />}
            />
            <Route
              path="gram-sabha/:id/minutes"
              element={<ParamSarpanchDetail View={SarpanchGramSabhaMinutesView} />}
            />
            <Route path="notices" element={<SarpanchNoticesListView />} />
            <Route
              path="notices/:id"
              element={<ParamSarpanchDetail View={SarpanchNoticeDetailView} />}
            />
            <Route path="notifications" element={<SarpanchNotificationsView />} />
            <Route path="profile" element={<SarpanchProfileView />} />
            <Route path="settings" element={<SarpanchProfileView />} />
            <Route path="projects" element={<SarpanchProjectsListView />} />
            <Route
              path="projects/:id"
              element={<ParamSarpanchDetail View={SarpanchProjectDetailView} />}
            />
            <Route
              path="labours"
              element={<LabourManagementView portalLabel={{ hi: 'सरपंच पोर्टल', en: 'Sarpanch Portal' }} />}
            />
            <Route
              path="attendance"
              element={
                <AttendanceHistoryAndReviewView
                  portalLabel={{ hi: 'सरपंच पोर्टल', en: 'Sarpanch Portal' }}
                  heading={{ hi: 'दैनिक श्रमिक उपस्थिति रिपोर्ट', en: 'Daily Labour Attendance Reports' }}
                />
              }
            />
            <Route
              path="worksite-monitoring"
              element={
                <WorksitesListView
                  portalLabel={{ hi: 'सरपंच पोर्टल', en: 'Sarpanch Portal' }}
                  title={{ hi: 'कार्यस्थल प्रगति निगरानी', en: 'Worksite Monitoring' }}
                />
              }
            />
            <Route
              path="labour-documents"
              element={<LabourDocumentsView portalLabel={{ hi: 'सरपंच पोर्टल', en: 'Sarpanch Portal' }} />}
            />
            <Route
              path="work-reports"
              element={<DailyWorkReportsView portalLabel={{ hi: 'सरपंच पोर्टल', en: 'Sarpanch Portal' }} />}
            />
            <Route path="reports" element={<SarpanchReportsView />} />
            <Route path="users" element={<UserManagementModule roleSlug="sarpanch" />} />
            <Route path="wards" element={<SarpanchWardsView initialWard="04" />} />
            <Route path="wards/:id" element={<ParamSarpanchWard />} />
          </Route>
        </Route>

        {/* Remaining 9 Role Portals */}
        {PORTAL_ROUTE_CONFIGS.map((portal) => (
          <Route key={portal.roleSlug} path={`/${portal.roleSlug}`}>
            <Route index element={<RoleLoginView roleSlug={portal.roleSlug} />} />
            <Route path="verify-otp" element={<RoleVerifyOtpView roleSlug={portal.roleSlug} />} />
            <Route path="select-role" element={<RoleSelectRoleView roleSlug={portal.roleSlug} />} />
            <Route
              path="pending-verification"
              element={<RolePendingVerificationView roleSlug={portal.roleSlug} />}
            />
            <Route
              path="access-denied"
              element={<RoleAccessDeniedView roleSlug={portal.roleSlug} />}
            />

            <Route
              element={
                <RoleRouteGuard roleSlug={portal.roleSlug}>
                  <RolePortalLayout roleSlug={portal.roleSlug} />
                </RoleRouteGuard>
              }
            >
              <Route path="dashboard" element={<RoleDashboardView roleSlug={portal.roleSlug} />} />
              <Route
                path="notifications"
                element={<RoleNotificationsView roleSlug={portal.roleSlug} />}
              />
              <Route path="profile" element={<RoleProfileView roleSlug={portal.roleSlug} />} />
              <Route path="settings" element={<RoleSettingsView roleSlug={portal.roleSlug} />} />

              {portal.usersManagement ? (
                <Route
                  path="users"
                  element={
                    <UserManagementModule
                      roleSlug={portal.roleSlug as 'sachiv' | 'grs' | 'admin'}
                    />
                  }
                />
              ) : null}

              {portal.isAdmin ? (
                <Route path="panchayats" element={<PanchayatManagementView />} />
              ) : null}

              {portal.modules.map((mod) => (
                <Route key={`${portal.roleSlug}-${mod.path}`} path={mod.path}>
                  {mod.list !== false ? (
                    <Route
                      index
                      element={
                        <RoleModuleView roleSlug={portal.roleSlug} moduleSlug={mod.moduleSlug} />
                      }
                    />
                  ) : null}
                  <Route
                    path=":id"
                    element={
                      <RoleDetailRoute roleSlug={portal.roleSlug} moduleSlug={mod.moduleSlug} />
                    }
                  />
                </Route>
              ))}
            </Route>
          </Route>
        ))}

        {/* Development Design System Showcase Routes */}
        {!environment.isProduction ? (
          <>
            <Route path="/design-system" element={<DesignSystemPreview />} />
            <Route path="/design-system/components" element={<ComponentShowcase />} />
            <Route path="/design-system/layouts" element={<LayoutPreview />} />
          </>
        ) : null}

        {/* 404 Fallback */}
        <Route path="*" element={<NotFoundView />} />
      </Routes>
    </Suspense>
  );
}
