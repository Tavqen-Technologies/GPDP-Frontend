import { http, HttpResponse } from 'msw';

/**
 * Baseline MSW request handlers for frontend-only development and tests.
 * Feature-specific handlers will be added incrementally per module.
 */
export const handlers = [
  http.get('*/api/v1/health', () => {
    return HttpResponse.json({
      status: 'ok',
      service: 'gpdp-frontend-mock',
    });
  }),
];
