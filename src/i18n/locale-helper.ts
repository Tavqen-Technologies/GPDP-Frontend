import { usePreferenceStore } from '@/store';
import type { AppLocale } from '@/types';
import { LOCALE_COOKIE_NAME } from './config';

/**
 * Updates language preference in Zustand store, HTML lang attribute,
 * and cookie synchronously without forcing a full page reload.
 */
export function persistLocalePreference(locale: AppLocale): void {
  const store = usePreferenceStore.getState();
  store.setLocale(locale);
  store.setHasSelectedLanguage(true);
  if (typeof document !== 'undefined') {
    document.documentElement.lang = locale;
    document.cookie = `${LOCALE_COOKIE_NAME}=${locale}; path=/; max-age=31536000; SameSite=Lax`;
  }
}
