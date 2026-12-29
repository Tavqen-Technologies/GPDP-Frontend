import type { FilterParams, PaginationParams, SortParams } from '@/types';

export interface ListQueryParams extends Partial<PaginationParams>, SortParams {
  filters?: FilterParams;
  search?: string;
}

/**
 * Centralized hierarchical query key factory.
 * Public resources and user-scoped resources are separated so logout can purge
 * user-specific caches without affecting public data.
 */
export const QUERY_KEYS = {
  health: ['health'] as const,
  public: {
    all: ['public'] as const,
    village: ['public', 'village'] as const,
    villageStats: (villageId: string) => ['public', 'village-stats', villageId] as const,
    members: (params?: ListQueryParams) => ['public', 'members', params ?? {}] as const,
    memberDetail: (id: string) => ['public', 'members', 'detail', id] as const,
    notices: (params?: ListQueryParams) => ['public', 'notices', params ?? {}] as const,
    noticeDetail: (id: string) => ['public', 'notices', 'detail', id] as const,
    schemes: (params?: ListQueryParams) => ['public', 'schemes', params ?? {}] as const,
    schemeDetail: (id: string) => ['public', 'schemes', 'detail', id] as const,
    gramSabha: (params?: ListQueryParams) => ['public', 'gram-sabha', params ?? {}] as const,
    gramSabhaDetail: (id: string) => ['public', 'gram-sabha', 'detail', id] as const,
    projects: (params?: ListQueryParams) => ['public', 'projects', params ?? {}] as const,
    projectDetail: (id: string) => ['public', 'projects', 'detail', id] as const,
    transparencySummary: (fy: string) => ['public', 'transparency', 'summary', fy] as const,
    transparencyList: (kind: string, params?: Record<string, unknown>) =>
      ['public', 'transparency', kind, params ?? {}] as const,
    documents: (params?: ListQueryParams) => ['public', 'documents', params ?? {}] as const,
    facilities: (params?: ListQueryParams) => ['public', 'facilities', params ?? {}] as const,
    services: (params?: ListQueryParams) => ['public', 'services', params ?? {}] as const,
    serviceDetail: (id: string) => ['public', 'services', 'detail', id] as const,
  },
  userScoped: {
    all: ['user-scoped'] as const,
    authMe: (userId?: string) => ['user-scoped', 'auth-me', userId ?? 'anonymous'] as const,
    citizenDashboard: (userId: string) => ['user-scoped', 'citizen-dashboard', userId] as const,
    citizenSearch: (userId: string, query: string) =>
      ['user-scoped', 'citizen-search', userId, query] as const,
    profile: (userId: string) => ['user-scoped', 'profile', userId] as const,
    complaints: (userId: string, params?: ListQueryParams) =>
      ['user-scoped', 'complaints', userId, params ?? {}] as const,
    complaintDetail: (userId: string, id: string) =>
      ['user-scoped', 'complaints', userId, 'detail', id] as const,
    feedbackList: (userId: string, params?: ListQueryParams) =>
      ['user-scoped', 'feedback', userId, params ?? {}] as const,
    feedbackDetail: (userId: string, id: string) =>
      ['user-scoped', 'feedback', userId, 'detail', id] as const,
    notificationPrefs: (userId: string) => ['user-scoped', 'notification-prefs', userId] as const,
    notifications: (userId: string, params?: ListQueryParams) =>
      ['user-scoped', 'notifications', userId, params ?? {}] as const,
    sarpanchDashboard: (ward: string, period: string) =>
      ['user-scoped', 'sarpanch', 'dashboard', ward, period] as const,
    sarpanchWards: (ward: string) => ['user-scoped', 'sarpanch', 'wards', ward] as const,
    sarpanchApprovals: (params?: Record<string, unknown>) =>
      ['user-scoped', 'sarpanch', 'approvals', params ?? {}] as const,
    sarpanchApprovalDetail: (id: string) =>
      ['user-scoped', 'sarpanch', 'approvals', 'detail', id] as const,
    sarpanchComplaints: (params?: Record<string, unknown>) =>
      ['user-scoped', 'sarpanch', 'complaints', params ?? {}] as const,
    sarpanchComplaintDetail: (id: string) =>
      ['user-scoped', 'sarpanch', 'complaints', 'detail', id] as const,
    sarpanchProjects: (params?: Record<string, unknown>) =>
      ['user-scoped', 'sarpanch', 'projects', params ?? {}] as const,
    sarpanchProjectDetail: (id: string) =>
      ['user-scoped', 'sarpanch', 'projects', 'detail', id] as const,
    sarpanchBudget: (fy: string) => ['user-scoped', 'sarpanch', 'budget', fy] as const,
    sarpanchReconciliation: (id?: string) =>
      ['user-scoped', 'sarpanch', 'reconciliation', id ?? 'WB-04'] as const,
    sarpanchGramSabha: (tab?: string) =>
      ['user-scoped', 'sarpanch', 'gram-sabha', tab ?? 'all'] as const,
    sarpanchGramSabhaDetail: (id: string) =>
      ['user-scoped', 'sarpanch', 'gram-sabha', 'detail', id] as const,
    sarpanchNotices: (params?: Record<string, unknown>) =>
      ['user-scoped', 'sarpanch', 'notices', params ?? {}] as const,
    sarpanchNoticeDetail: (id: string) =>
      ['user-scoped', 'sarpanch', 'notices', 'detail', id] as const,
    sarpanchReports: (params?: Record<string, unknown>) =>
      ['user-scoped', 'sarpanch', 'reports', params ?? {}] as const,
    sarpanchNotifications: (tab = 'ALL', category = 'ALL') =>
      ['user-scoped', 'sarpanch', 'notifications', tab, category] as const,
    sarpanchProfile: (userId = 'active') => ['user-scoped', 'sarpanch', 'profile', userId] as const,
    userManagementAll: ['user-scoped', 'user-management'] as const,
    userManagementList: (actorId: string, roleSlug: string, params?: Record<string, unknown>) =>
      ['user-scoped', 'user-management', 'list', actorId, roleSlug, params ?? {}] as const,
    userManagementDetail: (actorId: string, userId: string) =>
      ['user-scoped', 'user-management', 'detail', actorId, userId] as const,
    userManagementPanchayats: (actorId: string) =>
      ['user-scoped', 'user-management', 'panchayats', actorId] as const,
    userManagementAuditLogs: (actorId: string, roleSlug: string) =>
      ['user-scoped', 'user-management', 'audit-logs', actorId, roleSlug] as const,
    userManagementVerifications: (actorId: string) =>
      ['user-scoped', 'user-management', 'business-verifications', actorId] as const,
    portalDashboard: (roleSlug: string) => ['user-scoped', 'portals', roleSlug, 'dashboard'] as const,
    portalModule: (roleSlug: string, moduleSlug: string) =>
      ['user-scoped', 'portals', roleSlug, 'module', moduleSlug] as const,
    portalDetail: (roleSlug: string, moduleSlug: string, id: string) =>
      ['user-scoped', 'portals', roleSlug, 'module', moduleSlug, id] as const,
    portalNotifications: (roleSlug: string) =>
      ['user-scoped', 'portals', roleSlug, 'notifications'] as const,
    portalProfile: (roleSlug: string, userId = 'active') =>
      ['user-scoped', 'portals', roleSlug, 'profile', userId] as const,
    portalSettings: (roleSlug: string) => ['user-scoped', 'portals', roleSlug, 'settings'] as const,
    workforceDashboard: (actorId: string) =>
      ['user-scoped', 'workforce', 'dashboard', actorId] as const,
    workforceProjects: (actorId: string) =>
      ['user-scoped', 'workforce', 'projects', actorId] as const,
    workforceLabours: (filters?: Record<string, unknown>) =>
      ['user-scoped', 'workforce', 'labours', filters ?? {}] as const,
    workforceLabourDetail: (id: string) =>
      ['user-scoped', 'workforce', 'labours', 'detail', id] as const,
    workforceAttendance: (filters?: Record<string, unknown>) =>
      ['user-scoped', 'workforce', 'attendance', filters ?? {}] as const,
    workforceDocuments: (filters?: Record<string, unknown>) =>
      ['user-scoped', 'workforce', 'documents', filters ?? {}] as const,
    workforceWorkReports: (filters?: Record<string, unknown>) =>
      ['user-scoped', 'workforce', 'work-reports', filters ?? {}] as const,
  },
} as const;
