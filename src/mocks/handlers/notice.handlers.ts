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

export const noticeHandlers = [
  http.get(apiPattern(API_ENDPOINTS.NOTICES.LIST), async ({ request }) => {
    const mode = resolveSimulationMode(request.url);
    const simulated = await applySimulationMode(mode);
    if (simulated) return simulated;

    if (mode === 'empty') {
      return jsonOk(emptyPaginatedResponse());
    }

    const db = getMockDb();
    const actor = resolveRequestUser(request);
    const savedIds = actor ? (db.savedNoticeIdsByUser[actor.id] ?? []) : [];
    const now = Date.now();

    const enriched = db.notices
      .filter((n) => n.status !== 'DRAFT' && n.status !== 'ARCHIVED' && (!n.expiresAt || new Date(n.expiresAt).getTime() >= now))
      .map((n) => ({
        ...n,
        isSavedByCitizen: savedIds.includes(n.id),
      }));

    const result = applyListQuery(enriched, request.url, {
      getSearchText: (n) => `${n.title.hi} ${n.title.en} ${n.summary.hi} ${n.summary.en}`,
      filterPredicate: (n, params) => {
        const category = params.get('category');
        if (category && n.category !== category) return false;
        const savedOnly = params.get('savedOnly');
        if (savedOnly === 'true' && !n.isSavedByCitizen) return false;
        const fromDate = params.get('fromDate');
        if (fromDate && n.publishedAt.slice(0, 10) < fromDate) return false;
        const ward = params.get('ward');
        if (ward && n.wardNumber && n.wardNumber !== ward) return false;
        return true;
      },
      getSortValue: (n, sortBy) => (sortBy === 'title' ? n.title.hi : n.publishedAt),
    });

    return jsonOk(result);
  }),

  http.get(apiPattern('/notices/:id'), async ({ request, params }) => {
    const simulated = await applySimulationMode(resolveSimulationMode(request.url));
    if (simulated) return simulated;

    const db = getMockDb();
    const actor = resolveRequestUser(request);
    const savedIds = actor ? (db.savedNoticeIdsByUser[actor.id] ?? []) : [];
    const notice = db.notices.find((n) => n.id === getParamId(params));

    if (!notice) {
      return jsonError(404, 'NOT_FOUND', 'errors.api.notFound');
    }

    return jsonOk({
      ...notice,
      isSavedByCitizen: savedIds.includes(notice.id),
    });
  }),

  http.post(apiPattern('/notices/:id/save'), async ({ request, params }) => {
    const simulated = await applySimulationMode(resolveSimulationMode(request.url));
    if (simulated) return simulated;

    const actor = resolveRequestUser(request);
    if (!actor) {
      return jsonError(401, 'UNAUTHORIZED', 'errors.api.unauthorized');
    }

    const db = getMockDb();
    const id = getParamId(params);
    const notice = db.notices.find((n) => n.id === id);
    if (!notice) {
      return jsonError(404, 'NOT_FOUND', 'errors.api.notFound');
    }

    const list = db.savedNoticeIdsByUser[actor.id] ?? [];
    const exists = list.includes(id);
    db.savedNoticeIdsByUser[actor.id] = exists ? list.filter((item) => item !== id) : [...list, id];
    persistMockDb();

    return jsonOk({
      id,
      isSavedByCitizen: !exists,
    });
  }),
];
