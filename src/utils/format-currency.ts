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

/**
 * Formats an exact backend decimal string (e.g. "850000.00" or "-35000.00")
 * into Indian Rupees formatting without floating-point rounding drift.
 */
export function formatDecimalInr(
  decimalValue: string | undefined | null,
  locale: AppLocale = 'hi',
  includePaise = false,
): string {
  if (!decimalValue) return '₹0';
  const cleaned = decimalValue.trim();
  const negative = cleaned.startsWith('-');
  const unsigned = negative ? cleaned.slice(1) : cleaned;
  const [wholeRaw = '0', fracRaw = '00'] = unsigned.split('.');
  const digits = wholeRaw.replace(/\D/g, '') || '0';
  const paddedFrac = (fracRaw.replace(/\D/g, '') + '00').slice(0, 2);

  // Indian numbering system grouping: last 3 digits, then pairs of 2
  const lastThree = digits.slice(-3);
  const rest = digits.slice(0, -3);
  const grouped = rest
    ? `${rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',')},${lastThree}`
    : lastThree;

  const showFrac = includePaise || paddedFrac !== '00';
  const prefix = negative ? '-₹' : '₹';
  void locale;
  return showFrac ? `${prefix}${grouped}.${paddedFrac}` : `${prefix}${grouped}`;
}
