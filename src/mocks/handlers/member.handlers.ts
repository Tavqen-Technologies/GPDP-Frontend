import { http } from 'msw';
import { API_ENDPOINTS } from '@/services/api/endpoints';
import { getMockDb } from '../data/mock-db';
import { applySimulationMode, resolveSimulationMode } from '../fixtures/simulation';
import { enrichMemberWithStoredPhoto } from '../persistence/profile-photo-store';
import {
  apiPattern,
  applyListQuery,
  emptyPaginatedResponse,
  getParamId,
  jsonError,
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
    const result = applyListQuery(
      db.members.map((m) => enrichMemberWithStoredPhoto(db.village.id, m)),
      request.url,
      {
      getSearchText: (item) =>
        `${item.fullName} ${item.designation.hi} ${item.designation.en} ${item.wardNumber ?? ''}`,
      filterPredicate: (item, params) => {
        const role = params.get('role');
        if (role && item.role !== role) return false;
        const ward = params.get('ward');
        if (ward && item.wardNumber !== ward) return false;
        return true;
      },
    });

    return jsonOk(result);
  }),

  http.get(apiPattern('/members/:id'), async ({ request, params }) => {
    const simulated = await applySimulationMode(resolveSimulationMode(request.url));
    if (simulated) return simulated;

    const db = getMockDb();
    const member = db.members.find((m) => m.id === getParamId(params));
    if (!member) {
      return jsonError(404, 'NOT_FOUND', 'errors.api.notFound');
    }

    return jsonOk(enrichMemberWithStoredPhoto(db.village.id, member));
  }),
];
