import { http } from 'msw';
import { API_ENDPOINTS } from '@/services/api/endpoints';
import { getMockDb } from '../data/mock-db';
import { applySimulationMode, resolveSimulationMode } from '../fixtures/simulation';
import {
  apiPattern,
  applyListQuery,
  emptyPaginatedResponse,
  jsonOk,
} from '../utils/mock-helpers';

export const memberHandlers = [
  http.get(apiPattern(API_ENDPOINTS.CITIZEN.MEMBERS), async ({ request }) => {
    const mode = resolveSimulationMode(request.url);
    const simulated = await applySimulationMode(mode);
    if (simulated) return simulated;

    if (mode === 'empty') {
      return jsonOk(emptyPaginatedResponse());
    }

    const db = getMockDb();
    const result = applyListQuery(db.members, request.url, {
      getSearchText: (item) =>
        `${item.fullName} ${item.designation.hi} ${item.designation.en} ${item.wardNumber ?? ''}`,
      filterPredicate: (item, params) => {
        const role = params.get('role');
        if (role && item.role !== role) return false;
        const ward = params.get('ward');
        if (ward && item.wardNumber !== ward) return false;
        return true;
      },
      getSortValue: (item, sortBy) => {
        if (sortBy === 'name') return item.fullName;
        return item.id;
      },
    });

    return jsonOk(result);
  }),
];
