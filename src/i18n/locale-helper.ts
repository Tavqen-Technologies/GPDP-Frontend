import { usePreferenceStore } from '@/store';
import type { AppLocale } from '@/types';
import { LOCALE_COOKIE_NAME } from './config';

/**
 * Updates language preference in Zustand store, HTML lang attribute,
 * and NEXT_LOCALE cookie cleanly outside React render closures.
 */
export function persistLocalePreference(locale: AppLocale): void {
  usePreferenceStore.getState().setLocale(locale);
  if (typeof document !== 'undefined') {
    document.documentElement.lang = locale;
    document.cookie = `${LOCALE_COOKIE_NAME}=${locale}; path=/; max-age=31536000; SameSite=Lax`;
  }
}
