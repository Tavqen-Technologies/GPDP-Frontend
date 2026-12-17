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

export const projectHandlers = [
  http.get(apiPattern(API_ENDPOINTS.PROJECTS.LIST), async ({ request }) => {
    const mode = resolveSimulationMode(request.url);
    const simulated = await applySimulationMode(mode);
    if (simulated) return simulated;

    if (mode === 'empty') {
      return jsonOk(emptyPaginatedResponse());
    }

    const db = getMockDb();
    const result = applyListQuery(db.projects, request.url, {
      getSearchText: (p) => `${p.title.hi} ${p.title.en} ${p.location.hi} ${p.wardNumber}`,
      filterPredicate: (p, params) => {
        const status = params.get('status');
        if (status && p.status !== status) return false;
        const category = params.get('category');
        if (category && p.category !== category) return false;
        const ward = params.get('ward');
        if (ward && p.wardNumber !== ward) return false;
        return true;
      },
      getSortValue: (p, sortBy) => {
        if (sortBy === 'progress') return p.progressPercent;
        if (sortBy === 'budget') return p.budgetInr;
        return p.id;
      },
    });
    return jsonOk(result);
  }),

  http.get(apiPattern('/projects/:id'), async ({ request, params }) => {
    const simulated = await applySimulationMode(resolveSimulationMode(request.url));
    if (simulated) return simulated;

    const db = getMockDb();
    const project = db.projects.find((p) => p.id === getParamId(params));
    if (!project) {
      return jsonError(404, 'NOT_FOUND', 'errors.api.notFound');
    }
    return jsonOk(project);
  }),
];
