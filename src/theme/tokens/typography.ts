import { defineTokens } from '@chakra-ui/react';

export const fonts = defineTokens.fonts({
  heading: {
    value:
      'var(--font-noto-devanagari), var(--font-inter), "Noto Sans Devanagari", "Inter", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", "Mangal", sans-serif',
  },
  body: {
    value:
      'var(--font-noto-devanagari), var(--font-inter), "Noto Sans Devanagari", "Inter", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", "Mangal", sans-serif',
  },
  mono: {
    value: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
  },
});

export const fontSizes = defineTokens.fontSizes({
  caption: { value: '0.8125rem' }, // 13px
  sm: { value: '0.875rem' }, // 14px
  md: { value: '1rem' }, // 16px
  lg: { value: '1.125rem' }, // 18px
  h4Mobile: { value: '1.125rem' }, // 18px
  h4Desktop: { value: '1.25rem' }, // 20px
  h3Mobile: { value: '1.25rem' }, // 20px
  h3Desktop: { value: '1.5rem' }, // 24px
  h2Mobile: { value: '1.4375rem' }, // 23px
  h2Desktop: { value: '1.75rem' }, // 28px
  h1Mobile: { value: '1.625rem' }, // 26px
  h1Desktop: { value: '2rem' }, // 32px
  displayMobile: { value: '1.875rem' }, // 30px
  displayDesktop: { value: '2.5rem' }, // 40px
});

export const fontWeights = defineTokens.fontWeights({
  normal: { value: '400' },
  medium: { value: '500' },
  semibold: { value: '600' },
  bold: { value: '700' },
});

export const lineHeights = defineTokens.lineHeights({
  tight: { value: '1.25' },
  snug: { value: '1.35' },
  normal: { value: '1.6' }, // Comfortable for Devanagari matras
  relaxed: { value: '1.75' },
});
