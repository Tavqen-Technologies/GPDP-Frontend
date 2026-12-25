import { API_ENDPOINTS } from '@/services/api/endpoints';
import { apiGet, apiPost } from '@/services/api/request';
import type { PaginatedResponse } from '@/services/api/types';
import type { Complaint, ComplaintCategory, ComplaintReply } from '@/types';

export interface CreateComplaintPayload {
  title: string;
  description: string;
  category: ComplaintCategory;
  categoryId?: string;
  wardNumber: string;
  wardId?: string;
  locality?: string;
  location?: string;
  landmark?: string;
  gpsCoordinates?: { lat: number; lng: number };
  images?: string[];
  mediaIds?: string[];
  clientDraftId?: string;
  isConfidential?: boolean;
  behalfOfName?: string;
  behalfOfMobile?: string;
}

export const complaintService = {
  list: (
    params: {
      page?: number;
      limit?: number;
      search?: string;
      status?: string;
      category?: string;
      fromDate?: string;
    },
    userId?: string,
  ) =>
    apiGet<PaginatedResponse<Complaint>>(API_ENDPOINTS.COMPLAINTS.LIST, {
      params,
      headers: userId ? { 'x-mock-user-id': userId } : undefined,
    }),

  getDetail: (id: string, userId?: string) =>
    apiGet<Complaint>(API_ENDPOINTS.COMPLAINTS.DETAIL(id), {
      headers: userId ? { 'x-mock-user-id': userId } : undefined,
    }),

  create: (payload: CreateComplaintPayload, userId?: string) =>
    apiPost<Complaint>(API_ENDPOINTS.COMPLAINTS.CREATE, payload, {
      submissionKey: payload.clientDraftId ?? `create-complaint:${userId ?? 'anon'}:${payload.category}`,
      headers: userId ? { 'x-mock-user-id': userId } : undefined,
    }),

  addReply: (id: string, message: string, userId?: string) =>
    apiPost<ComplaintReply>(
      API_ENDPOINTS.COMPLAINTS.REPLIES(id),
      { message },
      { headers: userId ? { 'x-mock-user-id': userId } : undefined },
    ),

  reopen: (id: string, reason: string, userId?: string) =>
    apiPost<Complaint>(
      API_ENDPOINTS.COMPLAINTS.REOPEN(id),
      { reason },
      { headers: userId ? { 'x-mock-user-id': userId } : undefined },
    ),

  close: (id: string, userId?: string) =>
    apiPost<Complaint>(API_ENDPOINTS.COMPLAINTS.CLOSE(id), undefined, {
      headers: userId ? { 'x-mock-user-id': userId } : undefined,
    }),

  submitFeedback: (id: string, payload: { rating: number; comment?: string }, userId?: string) =>
    apiPost<Complaint>(API_ENDPOINTS.ME.COMPLAINT_FEEDBACK(id), payload, {
      headers: userId ? { 'x-mock-user-id': userId } : undefined,
    }),
};
