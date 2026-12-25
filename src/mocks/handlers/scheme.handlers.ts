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
    const categoryAliases: Record<string, readonly string[]> = {
      FARMER: ['FARMER', 'AGRICULTURE'],
      AGRICULTURE: ['AGRICULTURE', 'FARMER'],
      STUDENT: ['STUDENT', 'EDUCATION'],
      EDUCATION: ['EDUCATION', 'STUDENT'],
      WOMEN: ['WOMEN', 'WOMEN_AND_CHILD'],
      WOMEN_AND_CHILD: ['WOMEN_AND_CHILD', 'WOMEN'],
      SENIOR_CITIZEN: ['SENIOR_CITIZEN', 'PENSION'],
    };

    const result = applyListQuery(db.schemes, request.url, {
      getSearchText: (s) => `${s.title.hi} ${s.title.en} ${s.summary.hi} ${s.summary.en} ${s.department.hi} ${s.department.en}`,
      filterPredicate: (s, params) => {
        const category = params.get('category');
        if (category) {
          const accepted = categoryAliases[category] ?? [category];
          if (!accepted.includes(s.category)) return false;
        }
        const level = params.get('level') || params.get('schemeLevel');
        if (level && s.schemeLevel !== level) return false;
        const status = params.get('status');
        if (status && s.status !== status) return false;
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
