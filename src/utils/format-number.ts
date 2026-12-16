import { APP_CONFIG } from '@/config/app.config';
import type { AppLocale } from '@/types';

const INTL_LOCALE_MAP: Record<AppLocale, string> = {
  hi: 'hi-IN',
  en: 'en-IN',
};

export function formatNumber(value: number, locale: AppLocale = APP_CONFIG.defaultLocale): string {
  if (!Number.isFinite(value)) {
    return '';
  }

  return new Intl.NumberFormat(INTL_LOCALE_MAP[locale]).format(value);
}
