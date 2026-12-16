import { describe, expect, it } from 'vitest';
import { formatCurrency } from '@/utils/format-currency';
import { formatDate } from '@/utils/format-date';
import { formatFileSize } from '@/utils/format-file-size';
import { formatNumber } from '@/utils/format-number';
import { maskMobile } from '@/utils/mask-mobile';

describe('Indian localization & formatting utilities', () => {
  it('formats dates in Asia/Kolkata timezone for Hindi and English', () => {
    const iso = '2026-08-15T10:30:00.000Z';
    const hiFormatted = formatDate(iso, { locale: 'hi' });
    const enFormatted = formatDate(iso, { locale: 'en' });

    expect(hiFormatted).toContain('2026');
    expect(enFormatted).toContain('2026');
    expect(formatDate('invalid-date')).toBe('');
  });

  it('formats Indian Rupees and Indian numbers cleanly', () => {
    const formatted = formatCurrency(150000, { locale: 'en' });
    expect(formatted).toContain('1,50,000');
    expect(formatCurrency(Number.NaN)).toBe('');

    expect(formatNumber(125000, 'en')).toBe('1,25,000');
    expect(formatNumber(Number.POSITIVE_INFINITY)).toBe('');
  });

  it('formats file sizes and masks mobile numbers safely', () => {
    expect(formatFileSize(500)).toBe('500 B');
    expect(formatFileSize(2048)).toBe('2.0 KB');
    expect(formatFileSize(2 * 1024 * 1024)).toBe('2.00 MB');

    expect(maskMobile('9876543210')).toBe('******3210');
    expect(maskMobile('12')).toBe('****');
  });
});
