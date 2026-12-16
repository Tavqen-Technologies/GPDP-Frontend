import { APP_CONFIG } from '@/config/app.config';
import type { AppLocale } from '@/types';

const INTL_LOCALE_MAP: Record<AppLocale, string> = {
  hi: 'hi-IN',
  en: 'en-IN',
};

export interface FormatCurrencyOptions {
  locale?: AppLocale;
  maximumFractionDigits?: number;
}

export function formatCurrency(amount: number, options: FormatCurrencyOptions = {}): string {
  if (!Number.isFinite(amount)) {
    return '';
  }

  const locale = options.locale ?? APP_CONFIG.defaultLocale;
  const intlLocale = INTL_LOCALE_MAP[locale];

  return new Intl.NumberFormat(intlLocale, {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: options.maximumFractionDigits ?? 0,
  }).format(amount);
}
