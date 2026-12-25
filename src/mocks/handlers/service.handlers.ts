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

export const serviceHandlers = [
  http.get(apiPattern(API_ENDPOINTS.SERVICES.LIST), async ({ request }) => {
    const mode = resolveSimulationMode(request.url);
    const simulated = await applySimulationMode(mode);
    if (simulated) return simulated;

    if (mode === 'empty') {
      return jsonOk(emptyPaginatedResponse());
    }

    const db = getMockDb();
    const approvedServices = db.services.filter(
      (s) => (s.verificationStatus === 'VERIFIED' || s.verificationStatus === 'APPROVED') && s.isActive !== false,
    );
    const result = applyListQuery(approvedServices, request.url, {
      getSearchText: (s) =>
        `${s.businessName} ${s.ownerName} ${s.description.hi} ${s.description.en} ${s.area.hi} ${s.area.en} ${s.category}`,
      filterPredicate: (s, params) => {
        const category = params.get('category');
        if (category && s.category !== category) return false;
        const ward = params.get('ward');
        if (ward && s.wardNumber !== ward) return false;
        const availableOnly = params.get('availableOnly');
        if (availableOnly === 'true' && !s.isAvailable) return false;
        return true;
      },
    });
    return jsonOk(result);
  }),

  http.get(apiPattern('/services/:id'), async ({ request, params }) => {
    const simulated = await applySimulationMode(resolveSimulationMode(request.url));
    if (simulated) return simulated;

    const db = getMockDb();
    const service = db.services.find(
      (s) =>
        s.id === getParamId(params) &&
        (s.verificationStatus === 'VERIFIED' || s.verificationStatus === 'APPROVED') &&
        s.isActive !== false,
    );
    if (!service) {
      return jsonError(404, 'NOT_FOUND', 'errors.api.notFound');
    }
    return jsonOk(service);
  }),
];
