import { API_ENDPOINTS } from '@/services/api/endpoints';
import { apiGet, apiPost } from '@/services/api/request';
import type { PaginatedResponse } from '@/services/api/types';
import type { GramSabhaMeeting, MeetingSuggestion } from '@/types';

export const gramSabhaService = {
  list: (params: { page?: number; limit?: number; status?: string; fromDate?: string }) =>
    apiGet<PaginatedResponse<GramSabhaMeeting>>(API_ENDPOINTS.MEETINGS.LIST, { params }),

  getDetail: (id: string) => apiGet<GramSabhaMeeting>(API_ENDPOINTS.MEETINGS.DETAIL(id)),

  submitSuggestion: (
    meetingId: string,
    payload: { topic: string; wardNumber: string; suggestion: string },
    userId?: string,
  ) =>
    apiPost<MeetingSuggestion>(API_ENDPOINTS.MEETINGS.SUGGESTIONS(meetingId), payload, {
      submissionKey: `suggestion:${meetingId}:${payload.topic.slice(0, 20)}`,
      headers: userId ? { 'x-mock-user-id': userId } : undefined,
    }),
};
