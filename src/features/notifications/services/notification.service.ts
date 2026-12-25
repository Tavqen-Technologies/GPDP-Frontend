import { API_ENDPOINTS } from '@/services/api/endpoints';
import { apiGet, apiPost, apiPut } from '@/services/api/request';
import type { PaginatedResponse } from '@/services/api/types';
import type { Notification, NotificationPreferences } from '@/types';

export type NotificationsListResponse = PaginatedResponse<Notification> & {
  unreadCount: number;
};

export const notificationService = {
  list: (
    params: {
      page?: number;
      limit?: number;
      category?: string;
      unreadOnly?: boolean;
      readStatus?: 'ALL' | 'UNREAD' | 'READ';
    },
    userId?: string,
  ) =>
    apiGet<NotificationsListResponse>(API_ENDPOINTS.ME.NOTIFICATIONS, {
      params,
      headers: userId ? { 'x-mock-user-id': userId } : undefined,
    }),

  markRead: (id: string, userId?: string) =>
    apiPost<{ notification: Notification; unreadCount: number }>(
      API_ENDPOINTS.ME.NOTIFICATION_READ(id),
      undefined,
      { headers: userId ? { 'x-mock-user-id': userId } : undefined },
    ),

  markAllRead: (userId?: string) =>
    apiPost<{ unreadCount: number }>(API_ENDPOINTS.ME.NOTIFICATIONS_READ_ALL, undefined, {
      headers: userId ? { 'x-mock-user-id': userId } : undefined,
    }),

  getPreferences: (userId?: string) =>
    apiGet<NotificationPreferences>(API_ENDPOINTS.ME.NOTIFICATION_PREFERENCES, {
      headers: userId ? { 'x-mock-user-id': userId } : undefined,
    }),

  updatePreferences: (payload: NotificationPreferences, userId?: string) =>
    apiPut<NotificationPreferences>(API_ENDPOINTS.ME.NOTIFICATION_PREFERENCES, payload, {
      headers: userId ? { 'x-mock-user-id': userId } : undefined,
    }),
};
