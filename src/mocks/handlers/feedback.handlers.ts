import { http } from 'msw';
import { API_ENDPOINTS } from '@/services/api/endpoints';
import { USER_ROLES, type CitizenFeedbackItem, type CitizenFeedbackKind } from '@/types';
import { getMockDb, persistMockDb, resolveRequestUser } from '../data/mock-db';
import { applySimulationMode, resolveSimulationMode } from '../fixtures/simulation';
import {
  apiPattern,
  applyListQuery,
  emptyPaginatedResponse,
  getParamId,
  jsonError,
  jsonOk,
} from '../utils/mock-helpers';

const DAILY_FEEDBACK_LIMIT = 10;

function sanitizeForCitizen(item: CitizenFeedbackItem): CitizenFeedbackItem {
  return {
    ...item,
    // Citizens never see internal staff-only remarks
    responses: item.responses.filter((r) => !r.isInternal),
  };
}

function sanitizeForStaff(item: CitizenFeedbackItem): CitizenFeedbackItem {
  if (!item.hideIdentity) {
    return item;
  }
  return {
    ...item,
    citizenName: 'पहचान गोपनीय (खाता संबद्ध) / Identity Concealed (Account Linked)',
  };
}

export const feedbackHandlers = [
  http.post(apiPattern(API_ENDPOINTS.FEEDBACK.CREATE), async ({ request }) => {
    const simulated = await applySimulationMode(resolveSimulationMode(request.url));
    if (simulated) return simulated;

    const actor = resolveRequestUser(request);
    if (!actor) {
      return jsonError(401, 'UNAUTHORIZED', 'errors.api.unauthorized');
    }

    const body = (await request.json().catch(() => ({}))) as {
      clientFeedbackId?: string;
      kind?: CitizenFeedbackKind;
      categoryId?: string;
      subject?: string;
      message?: string;
      hideIdentity?: boolean;
      mediaIds?: string[];
    };

    const db = getMockDb();

    // Idempotency by clientFeedbackId
    if (body.clientFeedbackId) {
      const existing = db.feedbackItems.find(
        (f) => f.citizenId === actor.id && f.clientFeedbackId === body.clientFeedbackId,
      );
      if (existing) {
        return jsonOk(sanitizeForCitizen(existing), 200);
      }
    }

    // Daily submission limit enforcement
    const todayPrefix = new Date().toISOString().slice(0, 10);
    const todayCount = db.feedbackItems.filter(
      (f) => f.citizenId === actor.id && f.createdAt.slice(0, 10) === todayPrefix,
    ).length;
    if (todayCount >= DAILY_FEEDBACK_LIMIT) {
      return jsonError(429, 'RATE_LIMIT', 'feedback.dailyLimitReached');
    }

    const subject = (body.subject ?? '').trim();
    const message = (body.message ?? '').trim();
    if (subject.length < 3 || message.length < 10) {
      return jsonError(422, 'VALIDATION_ERROR', 'errors.api.validation', {
        ...(subject.length < 3 ? { subject: ['validation.minLength'] } : {}),
        ...(message.length < 10 ? { message: ['validation.minLength'] } : {}),
      });
    }

    const now = new Date().toISOString();
    const seq = db.feedbackItems.length + 101;
    const mediaIds = Array.isArray(body.mediaIds) ? body.mediaIds : [];
    const created: CitizenFeedbackItem = {
      id: `fbk-${Date.now()}`,
      clientFeedbackId: body.clientFeedbackId?.trim() || `cfbk-${Date.now()}`,
      trackingCode: `FBK-2026-${String(seq).padStart(5, '0')}`,
      citizenId: actor.id,
      citizenName: actor.fullName || 'नागरिक',
      wardNumber: actor.wardNumber ?? '01',
      kind: body.kind ?? 'FEEDBACK',
      categoryId: body.categoryId ?? 'GENERAL',
      subject,
      message,
      hideIdentity: Boolean(body.hideIdentity),
      mediaIds,
      attachments: mediaIds.map((mId, idx) => ({
        mediaId: mId,
        url: '/images/sample-work-after.svg',
        fileName: `attachment-${idx + 1}.jpg`,
      })),
      status: 'SUBMITTED',
      createdAt: now,
      updatedAt: now,
      responses: [],
    };

    db.feedbackItems.unshift(created);

    // Notify Sachiv / Sarpanch so authorized officials see the submission immediately
    for (const targetRole of [USER_ROLES.SACHIV, USER_ROLES.SARPANCH]) {
      const targetUser = Object.values(db.users).find((u) => u.role === targetRole);
      if (targetUser) {
        db.notifications.unshift({
          id: `ntf-fbk-${Date.now()}-${targetRole}`,
          userId: targetUser.id,
          title: {
            hi: `नया नागरिक ${created.kind === 'SUGGESTION' ? 'सुझाव' : 'फीडबैक'} (${created.trackingCode})`,
            en: `New Citizen ${created.kind} (${created.trackingCode})`,
          },
          message: {
            hi: created.subject,
            en: created.subject,
          },
          category: 'GENERAL',
          isRead: false,
          createdAt: now,
        });
      }
    }
    persistMockDb();

    return jsonOk(sanitizeForCitizen(created), 201);
  }),

  http.get(apiPattern(API_ENDPOINTS.ME.FEEDBACK), async ({ request }) => {
    const mode = resolveSimulationMode(request.url);
    const simulated = await applySimulationMode(mode);
    if (simulated) return simulated;

    const actor = resolveRequestUser(request);
    if (!actor) {
      return jsonError(401, 'UNAUTHORIZED', 'errors.api.unauthorized');
    }

    if (mode === 'empty') {
      return jsonOk(emptyPaginatedResponse());
    }

    const db = getMockDb();
    const own = db.feedbackItems
      .filter((f) => f.citizenId === actor.id)
      .map(sanitizeForCitizen);

    const paginated = applyListQuery(own, request.url, {
      getSearchText: (f) => `${f.trackingCode} ${f.subject} ${f.message}`,
      filterPredicate: (f, params) => {
        const kind = params.get('kind');
        if (kind && f.kind !== kind) return false;
        const status = params.get('status');
        if (status && f.status !== status) return false;
        return true;
      },
      getSortValue: (f) => f.createdAt,
    });

    return jsonOk(paginated);
  }),

  http.get(apiPattern('/me/feedback/:id'), async ({ params, request }) => {
    const simulated = await applySimulationMode(resolveSimulationMode(request.url));
    if (simulated) return simulated;

    const actor = resolveRequestUser(request);
    if (!actor) {
      return jsonError(401, 'UNAUTHORIZED', 'errors.api.unauthorized');
    }

    const db = getMockDb();
    const id = getParamId(params);
    const found = db.feedbackItems.find((f) => f.id === id);
    if (!found) {
      return jsonError(404, 'NOT_FOUND', 'errors.api.notFound');
    }
    if (found.citizenId !== actor.id) {
      return jsonError(403, 'FORBIDDEN', 'errors.api.forbidden');
    }

    return jsonOk(sanitizeForCitizen(found));
  }),

  // Authorized Panchayat Officials view & response endpoints for cross-role sync
  http.get(apiPattern('/feedback/staff'), async ({ request }) => {
    const actor = resolveRequestUser(request);
    if (!actor) return jsonError(401, 'UNAUTHORIZED', 'errors.api.unauthorized');
    if (actor.role === USER_ROLES.CITIZEN || actor.role === USER_ROLES.BUSINESS_OWNER) {
      return jsonError(403, 'FORBIDDEN', 'errors.api.forbidden');
    }

    const db = getMockDb();
    return jsonOk({ items: db.feedbackItems.map(sanitizeForStaff) });
  }),

  http.post(apiPattern('/feedback/:id/responses'), async ({ params, request }) => {
    const actor = resolveRequestUser(request);
    if (!actor) return jsonError(401, 'UNAUTHORIZED', 'errors.api.unauthorized');
    if (actor.role === USER_ROLES.CITIZEN || actor.role === USER_ROLES.BUSINESS_OWNER) {
      return jsonError(403, 'FORBIDDEN', 'errors.api.forbidden');
    }

    const db = getMockDb();
    const id = getParamId(params);
    const found = db.feedbackItems.find((f) => f.id === id);
    if (!found) return jsonError(404, 'NOT_FOUND', 'errors.api.notFound');

    const body = (await request.json().catch(() => ({}))) as { message?: string; isInternal?: boolean };
    const message = (body.message ?? '').trim();
    if (message.length < 3) {
      return jsonError(422, 'VALIDATION_ERROR', 'errors.api.validation', {
        message: ['validation.minLength'],
      });
    }

    const now = new Date().toISOString();
    found.responses.push({
      id: `frep-${Date.now()}`,
      authorName: actor.fullName,
      authorRole: actor.role,
      message,
      isInternal: Boolean(body.isInternal),
      createdAt: now,
    });
    if (!body.isInternal) {
      found.status = 'RESPONDED';
      found.updatedAt = now;
      db.notifications.unshift({
        id: `ntf-fbk-rep-${Date.now()}`,
        userId: found.citizenId,
        title: {
          hi: `फीडबैक ${found.trackingCode} पर आधिकारिक उत्तर`,
          en: `Official Reply on Feedback ${found.trackingCode}`,
        },
        message: { hi: message, en: message },
        category: 'GENERAL',
        isRead: false,
        createdAt: now,
        targetRoute: '/feedback',
      });
    }
    persistMockDb();

    return jsonOk(sanitizeForStaff(found), 201);
  }),
];
