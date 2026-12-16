import { http } from 'msw';
import { API_ENDPOINTS } from '@/services/api/endpoints';
import { type Complaint, USER_ROLES } from '@/types';
import { getMockDb, resolveRequestUser } from '../data/mock-db';
import { applySimulationMode, resolveSimulationMode } from '../fixtures/simulation';
import {
  apiPattern,
  applyListQuery,
  emptyPaginatedResponse,
  getParamId,
  jsonError,
  jsonOk,
} from '../utils/mock-helpers';

export const complaintHandlers = [
  http.get(apiPattern(API_ENDPOINTS.COMPLAINTS.LIST), async ({ request }) => {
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
    const visibleComplaints =
      actor.role === USER_ROLES.CITIZEN
        ? db.complaints.filter((c) => c.citizenId === actor.id)
        : db.complaints;

    const result = applyListQuery(visibleComplaints, request.url, {
      getSearchText: (c) => `${c.ticketNumber} ${c.title} ${c.description} ${c.wardNumber}`,
      filterPredicate: (c, params) => {
        const status = params.get('status');
        if (status && c.status !== status) return false;
        const category = params.get('category');
        if (category && c.category !== category) return false;
        const ward = params.get('ward');
        if (ward && c.wardNumber !== ward) return false;
        return true;
      },
      getSortValue: (c, sortBy) => {
        if (sortBy === 'title') return c.title;
        if (sortBy === 'status') return c.status;
        return c.createdAt;
      },
    });

    return jsonOk(result);
  }),

  http.post(apiPattern(API_ENDPOINTS.COMPLAINTS.CREATE), async ({ request }) => {
    const simulated = await applySimulationMode(resolveSimulationMode(request.url));
    if (simulated) return simulated;

    const actor = resolveRequestUser(request);
    if (!actor) {
      return jsonError(401, 'UNAUTHORIZED', 'errors.api.unauthorized');
    }

    const body = (await request.json().catch(() => ({}))) as Partial<
      Pick<Complaint, 'title' | 'description' | 'category' | 'wardNumber' | 'priority'>
    >;

    const title = (body.title ?? '').trim();
    const description = (body.description ?? '').trim();
    if (title.length < 3 || description.length < 5) {
      return jsonError(422, 'VALIDATION_ERROR', 'errors.api.validation', {
        ...(title.length < 3 ? { title: ['validation.minLength'] } : {}),
        ...(description.length < 5 ? { description: ['validation.minLength'] } : {}),
      });
    }

    const db = getMockDb();
    const seq = db.complaints.length + 101;
    const now = new Date().toISOString();
    const created: Complaint = {
      id: `cmp-${seq}`,
      ticketNumber: `GP-CMP-2026-${seq}`,
      citizenId: actor.id,
      citizenName: actor.fullName || 'नागरिक (डेमो)',
      title,
      description,
      category: body.category ?? 'GENERAL',
      wardNumber: body.wardNumber ?? actor.wardNumber ?? '01',
      status: 'SUBMITTED',
      priority: body.priority ?? 'MEDIUM',
      createdAt: now,
      updatedAt: now,
      replies: [],
    };

    db.complaints.unshift(created);
    db.notifications.unshift({
      id: `ntf-${Date.now()}`,
      userId: actor.id,
      title: {
        hi: `शिकायत ${created.ticketNumber} दर्ज`,
        en: `Complaint ${created.ticketNumber} Submitted`,
      },
      message: {
        hi: created.title,
        en: created.title,
      },
      category: 'COMPLAINT',
      isRead: false,
      createdAt: now,
    });

    return jsonOk(created, 201);
  }),

  http.get(apiPattern('/complaints/:id'), async ({ request, params }) => {
    const simulated = await applySimulationMode(resolveSimulationMode(request.url));
    if (simulated) return simulated;

    const actor = resolveRequestUser(request);
    if (!actor) {
      return jsonError(401, 'UNAUTHORIZED', 'errors.api.unauthorized');
    }

    const db = getMockDb();
    const complaint = db.complaints.find((item) => item.id === getParamId(params));
    if (!complaint) {
      return jsonError(404, 'NOT_FOUND', 'errors.api.notFound');
    }

    if (actor.role === USER_ROLES.CITIZEN && complaint.citizenId !== actor.id) {
      return jsonError(403, 'FORBIDDEN', 'errors.api.forbidden');
    }

    return jsonOk(complaint);
  }),

  http.post(apiPattern('/complaints/:id/replies'), async ({ request, params }) => {
    const simulated = await applySimulationMode(resolveSimulationMode(request.url));
    if (simulated) return simulated;

    const actor = resolveRequestUser(request);
    if (!actor) {
      return jsonError(401, 'UNAUTHORIZED', 'errors.api.unauthorized');
    }

    const db = getMockDb();
    const complaint = db.complaints.find((item) => item.id === getParamId(params));
    if (!complaint) {
      return jsonError(404, 'NOT_FOUND', 'errors.api.notFound');
    }

    const body = (await request.json().catch(() => ({}))) as { message?: string };
    const message = (body.message ?? '').trim();
    if (!message) {
      return jsonError(422, 'VALIDATION_ERROR', 'errors.api.validation', {
        message: ['validation.required'],
      });
    }

    const reply = {
      id: `rep-${Date.now()}`,
      complaintId: complaint.id,
      authorId: actor.id,
      authorName: actor.fullName,
      authorRole: actor.role,
      message,
      createdAt: new Date().toISOString(),
    };
    complaint.replies.push(reply);
    complaint.updatedAt = reply.createdAt;

    return jsonOk(reply, 201);
  }),

  http.post(apiPattern('/complaints/:id/reopen'), async ({ request, params }) => {
    const simulated = await applySimulationMode(resolveSimulationMode(request.url));
    if (simulated) return simulated;

    const actor = resolveRequestUser(request);
    if (!actor) {
      return jsonError(401, 'UNAUTHORIZED', 'errors.api.unauthorized');
    }

    const db = getMockDb();
    const complaint = db.complaints.find((item) => item.id === getParamId(params));
    if (!complaint) {
      return jsonError(404, 'NOT_FOUND', 'errors.api.notFound');
    }

    if (actor.role === USER_ROLES.CITIZEN && complaint.citizenId !== actor.id) {
      return jsonError(403, 'FORBIDDEN', 'errors.api.forbidden');
    }

    complaint.status = 'REOPENED';
    complaint.updatedAt = new Date().toISOString();
    return jsonOk(complaint);
  }),

  http.post(apiPattern('/complaints/:id/close'), async ({ request, params }) => {
    const simulated = await applySimulationMode(resolveSimulationMode(request.url));
    if (simulated) return simulated;

    const actor = resolveRequestUser(request);
    if (!actor) {
      return jsonError(401, 'UNAUTHORIZED', 'errors.api.unauthorized');
    }

    const db = getMockDb();
    const complaint = db.complaints.find((item) => item.id === getParamId(params));
    if (!complaint) {
      return jsonError(404, 'NOT_FOUND', 'errors.api.notFound');
    }

    complaint.status = 'CLOSED';
    complaint.updatedAt = new Date().toISOString();
    return jsonOk(complaint);
  }),
];
