import { API_ENDPOINTS } from '@/services/api/endpoints';
import { apiGet, apiPost } from '@/services/api/request';
import type { PaginatedResponse } from '@/services/api/types';
import type { CitizenFeedbackItem, CitizenFeedbackKind } from '@/types';

export interface CreateFeedbackPayload {
  clientFeedbackId: string;
  kind: CitizenFeedbackKind;
  categoryId: string;
  subject: string;
  message: string;
  hideIdentity: boolean;
  mediaIds: string[];
}

export const feedbackService = {
  create: (payload: CreateFeedbackPayload, userId?: string) =>
    apiPost<CitizenFeedbackItem>(API_ENDPOINTS.FEEDBACK.CREATE, payload, {
      submissionKey: payload.clientFeedbackId,
      headers: userId ? { 'x-mock-user-id': userId } : undefined,
    }),

  listMine: (params: { page?: number; limit?: number; kind?: string }, userId?: string) =>
    apiGet<PaginatedResponse<CitizenFeedbackItem>>(API_ENDPOINTS.ME.FEEDBACK, {
      params,
      headers: userId ? { 'x-mock-user-id': userId } : undefined,
    }),

  getDetail: (id: string, userId?: string) =>
    apiGet<CitizenFeedbackItem>(API_ENDPOINTS.ME.FEEDBACK_DETAIL(id), {
      headers: userId ? { 'x-mock-user-id': userId } : undefined,
    }),
};
