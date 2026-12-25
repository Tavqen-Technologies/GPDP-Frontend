import { API_ENDPOINTS } from '@/services/api/endpoints';
import { apiGet, apiPatch, apiPost } from '@/services/api/request';
import type { PaginatedResponse } from '@/services/api/types';
import type {
  AccountStatus,
  AuditLog,
  BusinessVerificationItem,
  CreateUserRequest,
  Panchayat,
  UpdateUserRequest,
  User,
  UserRole,
} from '@/types';

export interface UsersListResponse extends PaginatedResponse<User> {
  summary: {
    total: number;
    active: number;
    inactive: number;
    pendingActivation: number;
    pendingVerification: number;
  };
  creatableRoles: readonly UserRole[];
}

export const userService = {
  listUsers: (params: {
    page?: number;
    limit?: number;
    search?: string;
    role?: string;
    status?: string;
    panchayatId?: string;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
  }) => apiGet<UsersListResponse>(API_ENDPOINTS.USERS.LIST, { params }),

  getUserDetail: (id: string) =>
    apiGet<{ user: User; activityLogs: AuditLog[] }>(API_ENDPOINTS.USERS.DETAIL(id)),

  createUser: (payload: CreateUserRequest) =>
    apiPost<{ user: User; activationToken: string }>(API_ENDPOINTS.USERS.CREATE, payload),

  updateUser: (id: string, payload: UpdateUserRequest) =>
    apiPatch<{ user: User }>(API_ENDPOINTS.USERS.UPDATE(id), payload),

  updateUserStatus: (id: string, payload: { status: AccountStatus; reason?: string }) =>
    apiPatch<{ user: User }>(API_ENDPOINTS.USERS.STATUS(id), payload),

  resendInvitation: (id: string) =>
    apiPost<{ sent: boolean; activationToken: string; user: User }>(
      API_ENDPOINTS.USERS.RESEND_INVITATION(id),
    ),

  resetUserPassword: (id: string) =>
    apiPost<{ initiated: boolean; user: User }>(API_ENDPOINTS.USERS.RESET_PASSWORD(id)),

  listPanchayats: () => apiGet<{ items: Panchayat[] }>(API_ENDPOINTS.PANCHAYATS.LIST),

  onboardPanchayat: (payload: {
    shortName: string;
    nameHi?: string;
    nameEn?: string;
    blockEn?: string;
    districtEn?: string;
    stateEn?: string;
    totalWards?: number;
    sarpanchName?: string;
    sarpanchMobile?: string;
  }) =>
    apiPost<{ panchayat: Panchayat; initialSarpanch: User | null }>(
      API_ENDPOINTS.PANCHAYATS.CREATE,
      payload,
    ),

  listAuditLogs: (params?: { userId?: string }) =>
    apiGet<{ items: AuditLog[] }>(API_ENDPOINTS.AUDIT_LOGS.LIST, { params }),

  listBusinessVerifications: () =>
    apiGet<{ items: BusinessVerificationItem[] }>(API_ENDPOINTS.BUSINESS.VERIFICATIONS),

  approveBusiness: (id: string) =>
    apiPost<{ verification: BusinessVerificationItem }>(API_ENDPOINTS.BUSINESS.APPROVE(id)),

  rejectBusiness: (id: string, reason: string) =>
    apiPost<{ verification: BusinessVerificationItem }>(API_ENDPOINTS.BUSINESS.REJECT(id), {
      reason,
    }),
};
