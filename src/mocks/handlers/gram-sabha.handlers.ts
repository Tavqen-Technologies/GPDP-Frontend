import { http } from 'msw';
import { API_ENDPOINTS } from '@/services/api/endpoints';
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

export const gramSabhaHandlers = [
  http.get(apiPattern(API_ENDPOINTS.MEETINGS.LIST), async ({ request }) => {
    const mode = resolveSimulationMode(request.url);
    const simulated = await applySimulationMode(mode);
    if (simulated) return simulated;

    if (mode === 'empty') {
      return jsonOk(emptyPaginatedResponse());
    }

    const db = getMockDb();
    const sanitizeMeeting = (m: (typeof db.meetings)[number]) => {
      const { minutesSummary, minutesUrl, ...rest } = m;
      return {
        ...rest,
        ...(m.isMinutesPublished !== false ? { minutesSummary, minutesUrl } : {}),
        suggestions: m.suggestions,
      };
    };

    const publishedMeetings = db.meetings
      .filter((m) => m.isPublished !== false)
      .map(sanitizeMeeting);

    const result = applyListQuery(publishedMeetings, request.url, {
      getSearchText: (m) => `${m.title.hi} ${m.title.en} ${m.agenda.hi} ${m.agenda.en}`,
      filterPredicate: (m, params) => {
        const status = params.get('status');
        if (status && m.status !== status) return false;
        const fromDate = params.get('fromDate');
        if (fromDate && m.scheduledAt.slice(0, 10) < fromDate) return false;
        return true;
      },
      getSortValue: (m) => m.scheduledAt,
    });
    return jsonOk(result);
  }),

  http.get(apiPattern('/meetings/:id'), async ({ request, params }) => {
    const simulated = await applySimulationMode(resolveSimulationMode(request.url));
    if (simulated) return simulated;

    const db = getMockDb();
    const meeting = db.meetings.find((m) => m.id === getParamId(params) && m.isPublished !== false);
    if (!meeting) {
      return jsonError(404, 'NOT_FOUND', 'errors.api.notFound');
    }
    const { minutesSummary, minutesUrl, ...rest } = meeting;
    return jsonOk({
      ...rest,
      ...(meeting.isMinutesPublished !== false ? { minutesSummary, minutesUrl } : {}),
    });
  }),

  http.post(apiPattern('/meetings/:id/suggestions'), async ({ request, params }) => {
    const simulated = await applySimulationMode(resolveSimulationMode(request.url));
    if (simulated) return simulated;

    const actor = resolveRequestUser(request);
    if (!actor) {
      return jsonError(401, 'UNAUTHORIZED', 'errors.api.unauthorized');
    }

    const db = getMockDb();
    const meeting = db.meetings.find((m) => m.id === getParamId(params));
    if (!meeting) {
      return jsonError(404, 'NOT_FOUND', 'errors.api.notFound');
    }

    const body = (await request.json().catch(() => ({}))) as {
      topic?: string;
      wardNumber?: string;
      suggestion?: string;
    };
    const topic = (body.topic ?? '').trim();
    const suggestionText = (body.suggestion ?? '').trim();
    if (topic.length < 3 || suggestionText.length < 5) {
      return jsonError(422, 'VALIDATION_ERROR', 'errors.api.validation', {
        ...(topic.length < 3 ? { topic: ['validation.minLength'] } : {}),
        ...(suggestionText.length < 5 ? { suggestion: ['validation.minLength'] } : {}),
      });
    }

    const seq = meeting.suggestions.length + 2;
    const created = {
      id: `sug-${Date.now()}`,
      referenceId: `GS-SUG-2026-${String(seq).padStart(3, '0')}`,
      meetingId: meeting.id,
      authorId: actor.id,
      authorName: actor.fullName || 'नागरिक',
      topic,
      wardNumber: body.wardNumber ?? actor.wardNumber ?? '01',
      suggestion: suggestionText,
      createdAt: new Date().toISOString(),
    };
    meeting.suggestions.unshift(created);
    persistMockDb();

    return jsonOk(created, 201);
  }),
];
