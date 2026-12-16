import { http } from 'msw';
import { API_ENDPOINTS } from '@/services/api/endpoints';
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

export const gramSabhaHandlers = [
  http.get(apiPattern(API_ENDPOINTS.MEETINGS.LIST), async ({ request }) => {
    const mode = resolveSimulationMode(request.url);
    const simulated = await applySimulationMode(mode);
    if (simulated) return simulated;

    if (mode === 'empty') {
      return jsonOk(emptyPaginatedResponse());
    }

    const db = getMockDb();
    const result = applyListQuery(db.meetings, request.url, {
      getSearchText: (m) => `${m.title.hi} ${m.title.en} ${m.agenda.hi} ${m.agenda.en}`,
      filterPredicate: (m, params) => {
        const status = params.get('status');
        if (status && m.status !== status) return false;
        return true;
      },
    });
    return jsonOk(result);
  }),

  http.get(apiPattern('/meetings/:id'), async ({ request, params }) => {
    const simulated = await applySimulationMode(resolveSimulationMode(request.url));
    if (simulated) return simulated;

    const db = getMockDb();
    const meeting = db.meetings.find((m) => m.id === getParamId(params));
    if (!meeting) {
      return jsonError(404, 'NOT_FOUND', 'errors.api.notFound');
    }
    return jsonOk(meeting);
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

    const body = (await request.json().catch(() => ({}))) as { suggestion?: string };
    const suggestionText = (body.suggestion ?? '').trim();
    if (suggestionText.length < 3) {
      return jsonError(422, 'VALIDATION_ERROR', 'errors.api.validation', {
        suggestion: ['validation.minLength'],
      });
    }

    const created = {
      id: `sug-${Date.now()}`,
      meetingId: meeting.id,
      authorId: actor.id,
      authorName: actor.fullName,
      suggestion: suggestionText,
      createdAt: new Date().toISOString(),
    };
    meeting.suggestions.push(created);

    return jsonOk(created, 201);
  }),
];
