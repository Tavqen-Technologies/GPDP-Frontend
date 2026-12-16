import { APP_CONFIG } from '@/config/app.config';
import type { AppLocale } from '@/types';

const INTL_LOCALE_MAP: Record<AppLocale, string> = {
  hi: 'hi-IN',
  en: 'en-IN',
};

export interface FormatDateOptions {
  locale?: AppLocale;
  includeTime?: boolean;
}

export function formatDate(input: Date | string | number, options: FormatDateOptions = {}): string {
  const date = input instanceof Date ? input : new Date(input);
  if (Number.isNaN(date.getTime())) {
    return '';
  }

  const locale = options.locale ?? APP_CONFIG.defaultLocale;
  const intlLocale = INTL_LOCALE_MAP[locale];

  const formatOptions: Intl.DateTimeFormatOptions = {
    timeZone: APP_CONFIG.timezone,
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    ...(options.includeTime
      ? {
          hour: '2-digit',
          minute: '2-digit',
          hour12: true,
        }
      : {}),
  };

  return new Intl.DateTimeFormat(intlLocale, formatOptions).format(date);
}

export function formatTime(input: Date | string | number, options: FormatDateOptions = {}): string {
  const date = input instanceof Date ? input : new Date(input);
  if (Number.isNaN(date.getTime())) {
    return '';
  }

  const locale = options.locale ?? APP_CONFIG.defaultLocale;
  const intlLocale = INTL_LOCALE_MAP[locale];

  return new Intl.DateTimeFormat(intlLocale, {
    timeZone: APP_CONFIG.timezone,
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).format(date);
}
