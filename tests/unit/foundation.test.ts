import { describe, expect, it } from 'vitest';
import enMessages from '../../messages/en.json';
import hiMessages from '../../messages/hi.json';
import { APP_CONFIG } from '@/config/app.config';
import { environment } from '@/config/environment';
import { FEATURE_FLAGS, isFeatureEnabled } from '@/config/features.config';
import { DEFAULT_LOCALE, isSupportedLocale } from '@/i18n/config';

describe('Foundation configuration', () => {
  it('exposes validated public env defaults without secrets', () => {
    expect(environment.defaultLocale).toBe('hi');
    expect(environment.appName).toBe('Gram Panchayat Digital Platform');
    expect(APP_CONFIG.timezone).toBe('Asia/Kolkata');
    expect(APP_CONFIG.multiVillageSupported).toBe(false);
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

  it('evaluates typed feature flags safely', () => {
    expect(isFeatureEnabled('complaints')).toBe(FEATURE_FLAGS.complaints);
    expect(isFeatureEnabled('voiceInput')).toBe(false);
  });
});
