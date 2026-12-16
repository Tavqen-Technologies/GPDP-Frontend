import { http } from 'msw';
import { API_ENDPOINTS } from '@/services/api/endpoints';
import { type Complaint, USER_ROLES } from '@/types';
import { maskMobile } from '@/utils/mask-mobile';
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
        const fromDate = params.get('fromDate');
        if (fromDate && c.createdAt.slice(0, 10) < fromDate) return false;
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

    const body = (await request.json().catch(() => ({}))) as {
      title?: string;
      description?: string;
      category?: Complaint['category'];
      wardNumber?: string;
      locality?: string;
      landmark?: string;
      gpsCoordinates?: { lat: number; lng: number };
      images?: string[];
      isConfidential?: boolean;
      behalfOfName?: string;
      behalfOfMobile?: string;
      priority?: Complaint['priority'];
    };

    const title = (body.title ?? '').trim();
    const description = (body.description ?? '').trim();
    if (title.length < 3 || description.length < 10) {
      return jsonError(422, 'VALIDATION_ERROR', 'errors.api.validation', {
        ...(title.length < 3 ? { title: ['validation.minLength'] } : {}),
        ...(description.length < 10 ? { description: ['validation.minLength'] } : {}),
      });
    }

    const db = getMockDb();
    const seq = db.complaints.length + 101;
    const now = new Date().toISOString();
    const id = `cmp-${seq}`;
    const ticketNumber = `CMP-2026-${String(seq).padStart(5, '0')}`;

    const created: Complaint = {
      id,
      ticketNumber,
      citizenId: actor.id,
      citizenName: body.isConfidential
        ? 'गोपनीय नागरिक / Confidential'
        : actor.fullName || 'नागरिक (डेमो)',
      title,
      description,
      category: body.category ?? 'CONSTRUCTION_OTHER',
      wardNumber: body.wardNumber ?? actor.wardNumber ?? '01',
      locality: body.locality?.trim() || undefined,
      landmark: body.landmark?.trim() || undefined,
      gpsCoordinates: body.gpsCoordinates,
      images: body.images?.slice(0, 3),
      isConfidential: Boolean(body.isConfidential),
      behalfOf: body.behalfOfName
        ? {
            name: body.behalfOfName.trim(),
            maskedMobile: maskMobile(body.behalfOfMobile ?? ''),
          }
        : undefined,
      assignedDepartment: {
        hi: 'ग्राम पंचायत नागरिक निवारण कक्ष',
        en: 'Gram Panchayat Grievance Cell',
      },
      status: 'SUBMITTED',
      priority: body.priority ?? 'MEDIUM',
      createdAt: now,
      updatedAt: now,
      replies: [],
      statusTimeline: [
        {
          status: 'SUBMITTED',
          timestamp: now,
          note: { hi: 'शिकायत सफलतापूर्वक दर्ज', en: 'Complaint submitted successfully' },
        },
      ],
    };

    db.complaints.unshift(created);
    db.notifications.unshift({
      id: `ntf-${Date.now()}`,
      userId: actor.id,
      title: {
        hi: `शिकायत ${created.ticketNumber} दर्ज`,
        en: `Complaint ${created.ticketNumber} Submitted`,
      },
      message: { hi: created.title, en: created.title },
      category: 'COMPLAINT',
      isRead: false,
      createdAt: now,
      targetRoute: `/complaints/${created.id}`,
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
    const id = getParamId(params);
    const complaint = db.complaints.find((item) => item.id === id);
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

    if (actor.role === USER_ROLES.CITIZEN && complaint.citizenId !== actor.id) {
      return jsonError(403, 'FORBIDDEN', 'errors.api.forbidden');
    }

    const body = (await request.json().catch(() => ({}))) as { message?: string };
    const message = (body.message ?? '').trim();
    if (!message) {
      return jsonError(422, 'VALIDATION_ERROR', 'errors.api.validation', {
        message: ['validation.required'],
      });
    }

    const now = new Date().toISOString();
    const reply = {
      id: `rep-${Date.now()}`,
      complaintId: complaint.id,
      authorId: actor.id,
      authorName: actor.fullName || 'नागरिक',
      authorRole: actor.role,
      message,
      createdAt: now,
    };
    complaint.replies.push(reply);
    complaint.updatedAt = now;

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

    const body = (await request.json().catch(() => ({}))) as { reason?: string };
    const reason = (body.reason ?? '').trim();
    if (reason.length < 5) {
      return jsonError(422, 'VALIDATION_ERROR', 'errors.api.validation', {
        reason: ['validation.minLength'],
      });
    }

    const now = new Date().toISOString();
    complaint.status = 'REOPENED';
    complaint.reopenReason = reason;
    complaint.updatedAt = now;
    complaint.statusTimeline.push({
      status: 'REOPENED',
      timestamp: now,
      note: { hi: reason, en: reason },
    });

    db.notifications.unshift({
      id: `ntf-${Date.now()}`,
      userId: complaint.citizenId,
      title: {
        hi: `शिकायत ${complaint.ticketNumber} पुनः खोली गई`,
        en: `Complaint ${complaint.ticketNumber} Reopened`,
      },
      message: { hi: reason, en: reason },
      category: 'COMPLAINT',
      isRead: false,
      createdAt: now,
      targetRoute: `/complaints/${complaint.id}`,
    });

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

    if (actor.role === USER_ROLES.CITIZEN && complaint.citizenId !== actor.id) {
      return jsonError(403, 'FORBIDDEN', 'errors.api.forbidden');
    }

    const now = new Date().toISOString();
    complaint.status = 'CLOSED';
    complaint.updatedAt = now;
    complaint.statusTimeline.push({
      status: 'CLOSED',
      timestamp: now,
      note: { hi: 'नागरिक द्वारा समाधान की पुष्टि', en: 'Resolution confirmed by citizen' },
    });

    db.notifications.unshift({
      id: `ntf-${Date.now()}`,
      userId: complaint.citizenId,
      title: {
        hi: `शिकायत ${complaint.ticketNumber} बंद की गई`,
        en: `Complaint ${complaint.ticketNumber} Closed`,
      },
      message: {
        hi: 'नागरिक द्वारा समाधान की पुष्टि के बाद शिकायत बंद कर दी गई।',
        en: 'Complaint closed after resolution confirmation.',
      },
      category: 'COMPLAINT',
      isRead: false,
      createdAt: now,
      targetRoute: `/complaints/${complaint.id}`,
    });

    return jsonOk(complaint);
  }),
];
