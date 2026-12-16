import { APP_CONFIG } from '@/config/app.config';
import type { AppLocale } from '@/types';

export const SUPPORTED_LOCALES: readonly AppLocale[] = APP_CONFIG.supportedLocales;

export const DEFAULT_LOCALE: AppLocale = APP_CONFIG.defaultLocale;

export const LOCALE_COOKIE_NAME = 'NEXT_LOCALE';

export const APP_TIMEZONE = APP_CONFIG.timezone;

export function isSupportedLocale(value: string | undefined): value is AppLocale {
  return SUPPORTED_LOCALES.includes(value as AppLocale);
}
