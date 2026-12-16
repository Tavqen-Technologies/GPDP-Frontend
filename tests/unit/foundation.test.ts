import { describe, expect, it } from 'vitest';
import enMessages from '../../messages/en.json';
import hiMessages from '../../messages/hi.json';
import { env } from '@/config/env';
import { DEFAULT_LOCALE, isSupportedLocale } from '@/i18n/config';

describe('Foundation configuration', () => {
  it('exposes validated public env defaults without secrets', () => {
    expect(env.NEXT_PUBLIC_DEFAULT_LOCALE).toBe('hi');
    expect(env.NEXT_PUBLIC_APP_NAME).toBe('Gram Panchayat Digital Platform');
  });

  it('defaults to Hindi and validates supported locales', () => {
    expect(DEFAULT_LOCALE).toBe('hi');
    expect(isSupportedLocale('hi')).toBe(true);
    expect(isSupportedLocale('en')).toBe(true);
    expect(isSupportedLocale('fr')).toBe(false);
    expect(isSupportedLocale(undefined)).toBe(false);
  });

  it('maintains top-level key parity between hi and en messages', () => {
    expect(Object.keys(hiMessages).sort()).toEqual(Object.keys(enMessages).sort());
  });

  it('intercepts baseline mock health endpoint via MSW', async () => {
    const response = await fetch('http://localhost:4000/api/v1/health');
    const data = (await response.json()) as { status: string; service: string };

    expect(response.ok).toBe(true);
    expect(data).toEqual({
      status: 'ok',
      service: 'gpdp-frontend-mock',
    });
  });
});
