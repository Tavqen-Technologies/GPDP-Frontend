import { API_ENDPOINTS } from '@/services/api/endpoints';
import { apiGet, apiPatch } from '@/services/api/request';
import type { PaginatedResponse } from '@/services/api/types';
import type { Notification } from '@/types';

export type NotificationsListResponse = PaginatedResponse<Notification> & {
  unreadCount: number;
};

export const notificationService = {
  list: (
    params: { page?: number; limit?: number; category?: string; unreadOnly?: boolean },
    userId?: string,
  ) =>
    apiGet<NotificationsListResponse>(API_ENDPOINTS.NOTIFICATIONS.LIST, {
      params,
      headers: userId ? { 'x-mock-user-id': userId } : undefined,
    }),

  markRead: (id: string, userId?: string) =>
    apiPatch<{ notification: Notification; unreadCount: number }>(
      API_ENDPOINTS.NOTIFICATIONS.READ(id),
      undefined,
      { headers: userId ? { 'x-mock-user-id': userId } : undefined },
    ),

  markAllRead: (userId?: string) =>
    apiPatch<{ unreadCount: number }>(API_ENDPOINTS.NOTIFICATIONS.READ_ALL, undefined, {
      headers: userId ? { 'x-mock-user-id': userId } : undefined,
    }),
};
