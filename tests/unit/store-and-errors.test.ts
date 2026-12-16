import { afterEach, describe, expect, it } from 'vitest';
import { sanitizeDiagnosticData } from '@/lib/errors';
import { getQueryClient } from '@/lib/query-client';
import { QUERY_KEYS } from '@/lib/query-keys';
import { SYNTHETIC_MOCK_CITIZEN } from '@/mocks/data/village.data';
import { AppApiError, normalizeHttpError, normalizeUnknownError } from '@/services/api/errors';
import { useAuthStore, usePreferenceStore } from '@/store';
import { USER_ROLES } from '@/types';

describe('Auth store, query cache cleanup, and error normalization', () => {
  afterEach(() => {
    useAuthStore.getState().clearSession();
    usePreferenceStore.getState().resetPreferences();
  });

  it('tracks mock login and clears user-scoped query cache on logout', () => {
    const queryClient = getQueryClient();
    queryClient.setQueryData(QUERY_KEYS.public.notices(), [{ id: 'n-1' }]);
    queryClient.setQueryData(
      QUERY_KEYS.userScoped.profile(SYNTHETIC_MOCK_CITIZEN.id),
      SYNTHETIC_MOCK_CITIZEN,
    );

    useAuthStore.getState().mockLogin({ user: SYNTHETIC_MOCK_CITIZEN });
    expect(useAuthStore.getState().status).toBe('authenticated');
    expect(useAuthStore.getState().activeRole).toBe(USER_ROLES.CITIZEN);

    useAuthStore.getState().logout();
    expect(useAuthStore.getState().status).toBe('unauthenticated');
    expect(useAuthStore.getState().user).toBeNull();
    expect(useAuthStore.getState().activeRole).toBeNull();

    expect(
      queryClient.getQueryData(QUERY_KEYS.userScoped.profile(SYNTHETIC_MOCK_CITIZEN.id)),
    ).toBeUndefined();
    expect(queryClient.getQueryData(QUERY_KEYS.public.notices())).toEqual([{ id: 'n-1' }]);
  });

  it('updates non-sensitive UI preferences without storing secrets', () => {
    usePreferenceStore.getState().setLocale('en');
    usePreferenceStore.getState().setFontSize('lg');
    expect(usePreferenceStore.getState().locale).toBe('en');
    expect(usePreferenceStore.getState().fontSize).toBe('lg');
  });

  it('normalizes HTTP and network/timeout errors safely', () => {
    const err401 = normalizeHttpError(401);
    expect(err401).toBeInstanceOf(AppApiError);
    expect(err401.code).toBe('UNAUTHORIZED');
    expect(err401.retryable).toBe(false);

    const err429 = normalizeHttpError(429);
    expect(err429.code).toBe('RATE_LIMITED');
    expect(err429.retryable).toBe(true);

    const errTimeout = normalizeUnknownError(new Error('aborted'), true);
    expect(errTimeout.code).toBe('TIMEOUT_ERROR');
    expect(errTimeout.retryable).toBe(true);

    const errNetwork = normalizeUnknownError(new TypeError('Failed to fetch'));
    expect(errNetwork.code).toBe('NETWORK_ERROR');
  });

  it('redacts sensitive fields from diagnostic metadata', () => {
    const sanitized = sanitizeDiagnosticData({
      mobile: '9876543210',
      otp: '123456',
      token: 'secret-token',
      villageCode: 'GP-001',
    }) as Record<string, unknown>;

    expect(sanitized.mobile).toBe('[REDACTED]');
    expect(sanitized.otp).toBe('[REDACTED]');
    expect(sanitized.token).toBe('[REDACTED]');
    expect(sanitized.villageCode).toBe('GP-001');
  });
});
