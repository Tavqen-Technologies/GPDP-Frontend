import { delay, http, HttpResponse } from 'msw';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { server } from '@/mocks/server';
import { apiGet, apiPost, configureApiAuthHooks } from '@/services/api';
import { API_ENDPOINTS } from '@/services/api/endpoints';
import { AppApiError } from '@/services/api/errors';

describe('API client + MSW integration', () => {
  afterEach(() => {
    configureApiAuthHooks({});
  });

  it('fetches synthetic health response from MSW handler', async () => {
    const res = await apiGet<{ status: string; service: string; villageCode: string }>(
      API_ENDPOINTS.HEALTH,
    );

    expect(res.success).toBe(true);
    expect(res.data).toEqual({
      status: 'ok',
      service: 'gpdp-frontend-mock',
      villageCode: 'GP-001',
    });
  });

  it('handles empty, unauthorized, and network-error simulations', async () => {
    const onUnauthorized = vi.fn();
    configureApiAuthHooks({ onUnauthorized });

    const emptyRes = await apiGet<{ status: string; items: unknown[] }>(API_ENDPOINTS.HEALTH, {
      params: { mode: 'empty' },
    });
    expect(emptyRes.data.items).toEqual([]);

    await expect(
      apiGet(API_ENDPOINTS.HEALTH, { params: { mode: 'unauthorized' } }),
    ).rejects.toMatchObject({
      code: 'UNAUTHORIZED',
      statusCode: 401,
    });
    expect(onUnauthorized).toHaveBeenCalledTimes(1);

    await expect(
      apiGet(API_ENDPOINTS.HEALTH, { params: { mode: 'network-error' } }),
    ).rejects.toMatchObject({
      code: 'NETWORK_ERROR',
    });
  });

  it('prevents duplicate concurrent non-idempotent submissions', async () => {
    server.use(
      http.post('*/api/v1/complaints', async () => {
        await delay(80);
        return HttpResponse.json({ success: true, data: { id: 'cmp-1' } });
      }),
    );

    const first = apiPost<{ id: string }>('/complaints', { title: 'Test' });
    await expect(apiPost<{ id: string }>('/complaints', { title: 'Test' })).rejects.toMatchObject({
      code: 'DUPLICATE_SUBMISSION',
    });

    const firstRes = await first;
    expect(firstRes.data.id).toBe('cmp-1');
  });

  it('supports configurable request timeout cancellation', async () => {
    await expect(
      apiGet(API_ENDPOINTS.HEALTH, { params: { mode: 'delay' }, timeoutMs: 25 }),
    ).rejects.toBeInstanceOf(AppApiError);
  });
});
