import type { AccountStatus, LocalizedText, UserRole } from '@/types';

export type PortalRoleSlug =
  | 'sachiv'
  | 'up-sarpanch'
  | 'sahayak-sachiv'
  | 'panch'
  | 'kotwar'
  | 'grs'
  | 'mate'
  | 'business'
  | 'admin';

export type PortalAuthKind = 'OFFICIAL_INVITATION' | 'BUSINESS_OTP' | 'ADMIN_CREDENTIAL';

export type PortalBadgeTone =
  | 'pending'
  | 'approved'
  | 'inProgress'
  | 'completed'
  | 'rejected'
  | 'returned'
  | 'info';

export interface PortalNavItemConfig {
  id: string;
  flowId: string;
  href: string;
  moduleSlug: string;
  labelHi: string;
  labelEn: string;
  iconKey:
    | 'dashboard'
    | 'notices'
    | 'gramSabha'
    | 'complaints'
    | 'citizens'
    | 'projects'
    | 'schemes'
    | 'services'
    | 'reports'
    | 'tasks'
    | 'visits'
    | 'wards'
    | 'documents'
    | 'followUps'
    | 'dataEntry'
    | 'applications'
    | 'meetings'
    | 'revisions'
    | 'summary'
    | 'proposals'
    | 'assignments'
    | 'deliveries'
    | 'announcements'
    | 'reminders'
    | 'routes'
    | 'evidence'
    | 'missedVisits'
    | 'workers'
    | 'attendance'
    | 'progress'
    | 'issues'
    | 'corrections'
    | 'requests'
    | 'allocation'
    | 'register'
    | 'listings'
    | 'hours'
    | 'verification'
    | 'publicProfile'
    | 'updates'
    | 'availability'
    | 'users'
    | 'roles'
    | 'villages'
    | 'modules'
    | 'support'
    | 'auditLogs'
    | 'accessReview'
    | 'notifications'
    | 'profile'
    | 'settings';
}

export interface PortalRoleMeta {
  role: UserRole;
  slug: PortalRoleSlug;
  authKind: PortalAuthKind;
  demoInvitationCode?: string;
  demoMobile?: string;
  demoOtp?: string;
  demoAdminId?: string;
  demoPasscode?: string;
  defaultScopeWard?: string;
  title: LocalizedText;
  subtitle: LocalizedText;
  portalName: LocalizedText;
  responsibility: LocalizedText;
  rootRoute: string;
  dashboardRoute: string;
  verifyOtpRoute: string;
  pendingRoute: string;
  accessDeniedRoute: string;
  selectRoleRoute: string;
  notificationsRoute: string;
  profileRoute: string;
  settingsRoute: string;
  navItems: readonly PortalNavItemConfig[];
  mobileBottomNavIds: readonly string[];
}

export interface PortalStatCardData {
  id: string;
  label: LocalizedText;
  value: string | number;
  tone: 'blue' | 'lavender' | 'peach' | 'yellow' | 'pink';
  href: string;
}

export interface PortalMonthlyPoint {
  key: string;
  label: LocalizedText;
  primaryValue: number;
  secondaryValue: number;
}

export interface PortalDonutSlice {
  id: string;
  label: LocalizedText;
  value: number;
  color: string;
}

export interface PortalActivityEntry {
  id: string;
  roleSlug: PortalRoleSlug | 'sarpanch' | 'citizen';
  title: LocalizedText;
  description: LocalizedText;
  actorName: string;
  timestamp: string;
  tone: PortalBadgeTone;
  targetHref?: string;
}

export interface PortalNotificationItem {
  id: string;
  roleSlug: PortalRoleSlug;
  title: LocalizedText;
  message: LocalizedText;
  category: 'ACTION' | 'WORKFLOW' | 'SYSTEM' | 'ALERT';
  createdAt: string;
  isRead: boolean;
  targetHref: string;
}

export interface PortalProfileState {
  userId?: string;
  loginId?: string;
  roleSlug: PortalRoleSlug;
  fullName: string;
  designation: LocalizedText;
  wardScope?: string;
  mobileMasked: string;
  email: string;
  officialEmail?: string | null;
  officeHours: string;
  panchayatId?: string;
  villageName: LocalizedText;
  districtName: LocalizedText;
  employeeOrRefCode: string;
  status?: AccountStatus;
  createdAt?: string;
  profileImageUrl?: string | null;
  lastUpdatedAt: string;
}

export interface PortalSettingsState {
  roleSlug: PortalRoleSlug;
  defaultLocale: 'hi' | 'en';
  compactDensity: boolean;
  emailAlerts: boolean;
  smsAlerts: boolean;
  autoRefreshMinutes: number;
}

export interface PortalRecordTimelineEvent {
  id: string;
  actor: string;
  roleLabel: LocalizedText;
  note: LocalizedText;
  timestamp: string;
}

export interface PortalModuleRecord {
  id: string;
  code: string;
  roleSlug: PortalRoleSlug;
  moduleSlug: string;
  title: LocalizedText;
  subtitle: LocalizedText;
  statusKey: string;
  statusLabel: LocalizedText;
  statusTone: PortalBadgeTone;
  wardNumber: string;
  category: LocalizedText;
  assigneeOrOwner: string;
  updatedAt: string;
  dueDate?: string;
  priority?: 'HIGH' | 'MEDIUM' | 'LOW';
  summary: LocalizedText;
  details: Record<string, string>;
  evidenceLabel?: string;
  timeline: PortalRecordTimelineEvent[];
}

export interface AttendanceSheetEntry {
  id: string;
  workerId: string;
  workerName: string;
  jobCardNo: string;
  wardNumber: string;
  workName: LocalizedText;
  date: string;
  present: boolean;
  flaggedMissing: boolean;
  verificationStatus: 'DRAFT' | 'SUBMITTED' | 'VERIFIED' | 'RETURNED';
  mateNote: string;
  grsRemark?: string;
}

export interface KotwarRouteStopItem {
  id: string;
  order: number;
  wardNumber: string;
  locationName: LocalizedText;
  deliveryCount: number;
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'MISSED';
  note: string;
}

export interface AdminRolePermissionRow {
  role: UserRole;
  roleLabel: LocalizedText;
  permissions: Record<string, boolean>;
}

export interface AdminModuleToggleItem {
  id: string;
  moduleKey: string;
  label: LocalizedText;
  dependsOn?: string;
  enabledForCitizen: boolean;
  enabledForOfficials: boolean;
}

export interface AdminVillageConfigState {
  villageId: string;
  villageName: LocalizedText;
  districtName: LocalizedText;
  stateName: LocalizedText;
  blockName: LocalizedText;
  pincode: string;
  totalWards: number;
  futureMultiVillageReady: boolean;
  activeTenantCode: string;
}

export interface AdminAuditLogEntry {
  id: string;
  timestamp: string;
  actorName: string;
  actorRole: UserRole;
  action: string;
  target: string;
  module: string;
  result: 'SUCCESS' | 'DENIED';
}

export interface PortalDashboardSnapshot {
  roleMeta: PortalRoleMeta;
  stats: PortalStatCardData[];
  monthlySeries: PortalMonthlyPoint[];
  statusBreakdown: PortalDonutSlice[];
  priorityItems: PortalModuleRecord[];
  recentActivity: PortalActivityEntry[];
  unreadNotificationsCount: number;
  alerts: LocalizedText[];
}

export interface PortalModuleSnapshot {
  roleMeta: PortalRoleMeta;
  moduleSlug: string;
  records: PortalModuleRecord[];
  attendanceEntries?: AttendanceSheetEntry[];
  routeStops?: KotwarRouteStopItem[];
  adminPermissions?: AdminRolePermissionRow[];
  adminModules?: AdminModuleToggleItem[];
  villageConfig?: AdminVillageConfigState;
  auditLogs?: AdminAuditLogEntry[];
  totalCount: number;
}
