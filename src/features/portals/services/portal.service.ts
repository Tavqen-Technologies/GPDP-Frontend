import { API_ENDPOINTS } from '@/services/api/endpoints';
import { apiDelete, apiGet, apiPatch, apiPost, apiUpload } from '@/services/api/request';
import type { ApiResponse } from '@/services/api/types';
import type { Permission, UserRole } from '@/types';
import type {
  AdminAuditLogEntry,
  AdminModuleToggleItem,
  AdminRolePermissionRow,
  AdminVillageConfigState,
  AttendanceSheetEntry,
  KotwarRouteStopItem,
  PortalDashboardSnapshot,
  PortalModuleRecord,
  PortalModuleSnapshot,
  PortalNotificationItem,
  PortalProfileState,
  PortalRoleSlug,
  PortalSettingsState,
} from '../types';

export interface PortalActionPayload {
  actionType:
    | 'CREATE_RECORD'
    | 'UPDATE_RECORD'
    | 'UPDATE_ATTENDANCE'
    | 'SUBMIT_ALL_ATTENDANCE'
    | 'UPDATE_ROUTE_STOP'
    | 'TOGGLE_PERMISSION'
    | 'TOGGLE_MODULE'
    | 'UPDATE_VILLAGE_CONFIG';
  recordId?: string;
  titleHi?: string;
  titleEn?: string;
  wardNumber?: string;
  note?: string;
  assignee?: string;
  nextStatusKey?: string;
  nextStatusHi?: string;
  nextStatusEn?: string;
  nextTone?: string;
  targetRole?: UserRole;
  permissionKey?: Permission;
  enabled?: boolean;
  moduleId?: string;
  targetChannel?: 'citizen' | 'officials';
  attendanceId?: string;
  present?: boolean;
  flaggedMissing?: boolean;
  stopId?: string;
  moveDirection?: 'UP' | 'DOWN';
  villageDistrict?: string;
  villagePincode?: string;
}

async function unwrap<T>(promise: Promise<ApiResponse<T>>): Promise<T> {
  const response = await promise;
  return response.data;
}

export const portalService = {
  getDashboard: async (roleSlug: PortalRoleSlug): Promise<PortalDashboardSnapshot> =>
    unwrap(apiGet<PortalDashboardSnapshot>(API_ENDPOINTS.PORTALS.DASHBOARD(roleSlug))),

  getModule: async (roleSlug: PortalRoleSlug, moduleSlug: string): Promise<PortalModuleSnapshot> =>
    unwrap(apiGet<PortalModuleSnapshot>(API_ENDPOINTS.PORTALS.MODULE(roleSlug, moduleSlug))),

  getRecordDetail: async (
    roleSlug: PortalRoleSlug,
    moduleSlug: string,
    id: string,
  ): Promise<{ record: PortalModuleRecord }> =>
    unwrap(
      apiGet<{ record: PortalModuleRecord }>(
        API_ENDPOINTS.PORTALS.RECORD_DETAIL(roleSlug, moduleSlug, id),
      ),
    ),

  performAction: async (
    roleSlug: PortalRoleSlug,
    moduleSlug: string,
    payload: PortalActionPayload,
  ): Promise<{
    record?: PortalModuleRecord;
    attendanceEntries?: AttendanceSheetEntry[];
    routeStops?: KotwarRouteStopItem[];
    adminPermissions?: AdminRolePermissionRow[];
    adminModules?: AdminModuleToggleItem[];
    villageConfig?: AdminVillageConfigState;
    auditLogs?: AdminAuditLogEntry[];
    message?: { hi: string; en: string };
  }> =>
    unwrap(apiPost(API_ENDPOINTS.PORTALS.ACTION(roleSlug, moduleSlug), payload)),

  getNotifications: async (
    roleSlug: PortalRoleSlug,
  ): Promise<{ items: PortalNotificationItem[]; unreadCount: number }> =>
    unwrap(apiGet(API_ENDPOINTS.PORTALS.NOTIFICATIONS(roleSlug))),

  markNotificationRead: async (
    roleSlug: PortalRoleSlug,
    id: string,
  ): Promise<{ item: PortalNotificationItem }> =>
    unwrap(apiPatch(API_ENDPOINTS.PORTALS.NOTIFICATION_READ(roleSlug, id), {})),

  markAllNotificationsRead: async (roleSlug: PortalRoleSlug): Promise<{ updated: boolean }> =>
    unwrap(apiPatch(API_ENDPOINTS.PORTALS.NOTIFICATIONS_READ_ALL(roleSlug), {})),

  getProfile: async (roleSlug: PortalRoleSlug): Promise<{ profile: PortalProfileState }> =>
    unwrap(apiGet(API_ENDPOINTS.PORTALS.PROFILE(roleSlug))),

  updateProfile: async (
    roleSlug: PortalRoleSlug,
    payload: { fullName?: string; officialEmail?: string; email?: string; officeHours?: string },
  ): Promise<{ profile: PortalProfileState }> =>
    unwrap(apiPatch(API_ENDPOINTS.PORTALS.PROFILE(roleSlug), payload)),

  uploadProfilePhoto: async (
    roleSlug: PortalRoleSlug,
    file: File,
  ): Promise<{ profile: PortalProfileState }> => {
    const formData = new FormData();
    formData.append('photo', file);
    return unwrap(apiUpload(API_ENDPOINTS.PORTALS.PROFILE_PHOTO(roleSlug), formData));
  },

  removeProfilePhoto: async (roleSlug: PortalRoleSlug): Promise<{ profile: PortalProfileState }> =>
    unwrap(apiDelete(API_ENDPOINTS.PORTALS.PROFILE_PHOTO(roleSlug))),

  getSettings: async (roleSlug: PortalRoleSlug): Promise<{ settings: PortalSettingsState }> =>
    unwrap(apiGet(API_ENDPOINTS.PORTALS.SETTINGS(roleSlug))),

  updateSettings: async (
    roleSlug: PortalRoleSlug,
    payload: Partial<PortalSettingsState>,
  ): Promise<{ settings: PortalSettingsState }> =>
    unwrap(apiPatch(API_ENDPOINTS.PORTALS.SETTINGS(roleSlug), payload)),
};
