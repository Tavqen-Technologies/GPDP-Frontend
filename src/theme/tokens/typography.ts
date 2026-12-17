import { defineTokens } from '@chakra-ui/react';

export const fonts = defineTokens.fonts({
  heading: {
    value:
      'var(--font-inter), var(--font-noto-devanagari), "Inter", "Noto Sans Devanagari", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", "Mangal", sans-serif',
  },
  body: {
    value:
      'var(--font-inter), var(--font-noto-devanagari), "Inter", "Noto Sans Devanagari", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", "Mangal", sans-serif',
  },
  mono: {
    value: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
  },
});

export const fontSizes = defineTokens.fontSizes({
  caption: { value: '0.875rem' }, // 14px
  sm: { value: '0.875rem' }, // 14px
  md: { value: '1rem' }, // 16px
  lg: { value: '1.125rem' }, // 18px
  h6: { value: '0.875rem' }, // 14px
  h5: { value: '1rem' }, // 16px
  h4Mobile: { value: '1.125rem' }, // 18px
  h4Desktop: { value: '1.125rem' }, // 18px
  h3Mobile: { value: '1.25rem' }, // 20px
  h3Desktop: { value: '1.25rem' }, // 20px
  h2Mobile: { value: '1.25rem' }, // 20px
  h2Desktop: { value: '1.375rem' }, // 22px
  h1Mobile: { value: '1.625rem' }, // 26px
  h1Desktop: { value: '2.125rem' }, // 34px
  kpi: { value: '2rem' }, // 32px
  displayMobile: { value: '1.625rem' }, // 26px
  displayDesktop: { value: '2.125rem' }, // 34px
});

export const fontWeights = defineTokens.fontWeights({
  normal: { value: '400' },
  medium: { value: '500' },
  semibold: { value: '600' },
  bold: { value: '700' },
});

export const lineHeights = defineTokens.lineHeights({
  tight: { value: '1.2' },
  snug: { value: '1.35' }, // Heading line height from Jivnara UI Guide
  normal: { value: '1.55' }, // Body line height from Jivnara UI Guide
  relaxed: { value: '1.65' },
});
