import { http } from 'msw';
import { API_ENDPOINTS } from '@/services/api/endpoints';
import { getMockDb } from '../data/mock-db';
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
    const result = applyListQuery(db.notices, request.url, {
      getSearchText: (n) => `${n.title.hi} ${n.title.en} ${n.summary.hi} ${n.summary.en}`,
      filterPredicate: (n, params) => {
        const category = params.get('category');
        if (category && n.category !== category) return false;
        return true;
      },
      getSortValue: (n, sortBy) => {
        if (sortBy === 'title') return n.title.hi;
        return n.publishedAt;
      },
    });
    return jsonOk(result);
  }),

  http.get(apiPattern('/notices/:id'), async ({ request, params }) => {
    const simulated = await applySimulationMode(resolveSimulationMode(request.url));
    if (simulated) return simulated;

    const db = getMockDb();
    const notice = db.notices.find((n) => n.id === getParamId(params));
    if (!notice) {
      return jsonError(404, 'NOT_FOUND', 'errors.api.notFound');
    }
    return jsonOk(notice);
  }),
];
