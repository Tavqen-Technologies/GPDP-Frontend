import { defineTextStyles } from '@chakra-ui/react';

export const textStyles = defineTextStyles({
  display: {
    value: {
      fontFamily: 'heading',
      fontSize: { base: '1.625rem', md: '2.125rem' }, // 26px–34px
      fontWeight: '700',
      lineHeight: '1.35',
      letterSpacing: '-0.015em',
      color: 'fg.secondary',
    },
  },
  heading1: {
    value: {
      fontFamily: 'heading',
      fontSize: { base: '1.625rem', md: '2rem' }, // 26px–32px
      fontWeight: '700',
      lineHeight: '1.35',
      color: 'fg.secondary',
    },
  },
  heading2: {
    value: {
      fontFamily: 'heading',
      fontSize: { base: '1.25rem', md: '1.375rem' }, // 20px–22px
      fontWeight: '700',
      lineHeight: '1.35',
      color: 'fg.secondary',
    },
  },
  heading3: {
    value: {
      fontFamily: 'heading',
      fontSize: '1.25rem', // 20px
      fontWeight: '700',
      lineHeight: '1.35',
      color: 'fg.secondary',
    },
  },
  heading4: {
    value: {
      fontFamily: 'heading',
      fontSize: '1.125rem', // 18px
      fontWeight: '700',
      lineHeight: '1.35',
      color: 'fg.secondary',
    },
  },
  heading5: {
    value: {
      fontFamily: 'heading',
      fontSize: '1rem', // 16px
      fontWeight: '700',
      lineHeight: '1.35',
      color: 'fg.secondary',
    },
  },
  heading6: {
    value: {
      fontFamily: 'heading',
      fontSize: '0.875rem', // 14px
      fontWeight: '700',
      lineHeight: '1.35',
      color: 'fg.secondary',
    },
  },
  kpiValue: {
    value: {
      fontFamily: 'heading',
      fontSize: '2rem', // 32px
      fontWeight: '700',
      lineHeight: '1.2',
    },
  },
  bodyLarge: {
    value: {
      fontFamily: 'body',
      fontSize: '1.125rem', // 18px
      fontWeight: '400',
      lineHeight: '1.55',
    },
  },
  bodyMedium: {
    value: {
      fontFamily: 'body',
      fontSize: '1rem', // 16px
      fontWeight: '400',
      lineHeight: '1.55',
    },
  },
  bodySmall: {
    value: {
      fontFamily: 'body',
      fontSize: '0.875rem', // 14px
      fontWeight: '400',
      lineHeight: '1.55',
    },
  },
  label: {
    value: {
      fontFamily: 'body',
      fontSize: '1rem', // 16px field heading/label
      fontWeight: '700',
      lineHeight: '1.35',
    },
  },
  caption: {
    value: {
      fontFamily: 'body',
      fontSize: '0.875rem', // 14px caption/placeholder
      fontWeight: '400',
      lineHeight: '1.55',
    },
  },
});
