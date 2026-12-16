import { http } from 'msw';
import { API_ENDPOINTS } from '@/services/api/endpoints';
import { getMockDb, resolveRequestUser } from '../data/mock-db';
import { applySimulationMode, resolveSimulationMode } from '../fixtures/simulation';
import { apiPattern, jsonError, jsonOk } from '../utils/mock-helpers';

export const profileHandlers = [
  http.get(apiPattern(API_ENDPOINTS.PROFILE.GET), async ({ request }) => {
    const simulated = await applySimulationMode(resolveSimulationMode(request.url));
    if (simulated) return simulated;

    const actor = resolveRequestUser(request);
    if (!actor) {
      return jsonError(401, 'UNAUTHORIZED', 'errors.api.unauthorized');
    }

    return jsonOk(actor);
  }),

  http.patch(apiPattern(API_ENDPOINTS.PROFILE.UPDATE), async ({ request }) => {
    const simulated = await applySimulationMode(resolveSimulationMode(request.url));
    if (simulated) return simulated;

    const actor = resolveRequestUser(request);
    if (!actor) {
      return jsonError(401, 'UNAUTHORIZED', 'errors.api.unauthorized');
    }

    const body = (await request.json().catch(() => ({}))) as {
      fullName?: string;
      wardNumber?: string;
      preferredLocale?: 'hi' | 'en';
    };

    const fullName =
      body.fullName !== undefined ? body.fullName.trim() : actor.fullName;
    if (fullName.length < 2) {
      return jsonError(422, 'VALIDATION_ERROR', 'errors.api.validation', {
        fullName: ['validation.minLength'],
      });
    }

    const db = getMockDb();
    const updated = {
      ...actor,
      fullName,
      wardNumber: body.wardNumber ?? actor.wardNumber,
      preferredLocale: body.preferredLocale ?? actor.preferredLocale,
      isProfileComplete: true,
    };
    db.users[actor.id] = updated;

    return jsonOk(updated);
  }),
];
