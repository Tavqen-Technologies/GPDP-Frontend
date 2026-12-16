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

export const schemeHandlers = [
  http.get(apiPattern(API_ENDPOINTS.SCHEMES.LIST), async ({ request }) => {
    const mode = resolveSimulationMode(request.url);
    const simulated = await applySimulationMode(mode);
    if (simulated) return simulated;

    if (mode === 'empty') {
      return jsonOk(emptyPaginatedResponse());
    }

    const db = getMockDb();
    const result = applyListQuery(db.schemes, request.url, {
      getSearchText: (s) => `${s.title.hi} ${s.title.en} ${s.summary.hi} ${s.department.hi}`,
      filterPredicate: (s, params) => {
        const category = params.get('category');
        if (category && s.category !== category) return false;
        const status = params.get('status');
        if (status && s.status !== status) return false;
        const hasDeadline = params.get('hasDeadline');
        if (hasDeadline === 'true' && !s.deadline) return false;
        return true;
      },
    });
    return jsonOk(result);
  }),

  http.get(apiPattern('/schemes/:id'), async ({ request, params }) => {
    const simulated = await applySimulationMode(resolveSimulationMode(request.url));
    if (simulated) return simulated;

    const db = getMockDb();
    const scheme = db.schemes.find((s) => s.id === getParamId(params));
    if (!scheme) {
      return jsonError(404, 'NOT_FOUND', 'errors.api.notFound');
    }
    return jsonOk(scheme);
  }),
];
