import { http, HttpResponse } from 'msw';
import { SYNTHETIC_VILLAGE_PROFILE } from '../data/village.data';
import { applySimulationMode, resolveSimulationMode } from '../fixtures/simulation';

export const healthHandlers = [
  http.get('*/api/v1/health', async ({ request }) => {
    const mode = resolveSimulationMode(request.url);
    const simulatedError = await applySimulationMode(mode);
    if (simulatedError) {
      return simulatedError;
    }

    if (mode === 'empty') {
      return HttpResponse.json({
        success: true,
        data: {
          status: 'ok',
          items: [],
        },
      });
    }

    return HttpResponse.json({
      success: true,
      data: {
        status: 'ok',
        service: 'gpdp-frontend-mock',
        villageCode: SYNTHETIC_VILLAGE_PROFILE.code,
      },
    });
  }),
];
