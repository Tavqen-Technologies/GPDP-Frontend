import { defineTextStyles } from '@chakra-ui/react';

export const textStyles = defineTextStyles({
  display: {
    value: {
      fontFamily: 'heading',
      fontSize: { base: '1.875rem', md: '2.5rem' }, // 30px mobile, 40px desktop
      fontWeight: '700',
      lineHeight: '1.25',
      letterSpacing: '-0.01em',
    },
  },
  heading1: {
    value: {
      fontFamily: 'heading',
      fontSize: { base: '1.625rem', md: '2rem' }, // 26px mobile, 32px desktop
      fontWeight: '700',
      lineHeight: '1.3',
    },
  },
  heading2: {
    value: {
      fontFamily: 'heading',
      fontSize: { base: '1.4375rem', md: '1.75rem' }, // 23px mobile, 28px desktop
      fontWeight: '600',
      lineHeight: '1.35',
    },
  },
  heading3: {
    value: {
      fontFamily: 'heading',
      fontSize: { base: '1.25rem', md: '1.5rem' }, // 20px mobile, 24px desktop
      fontWeight: '600',
      lineHeight: '1.4',
    },
  },
  heading4: {
    value: {
      fontFamily: 'heading',
      fontSize: { base: '1.125rem', md: '1.25rem' }, // 18px mobile, 20px desktop
      fontWeight: '600',
      lineHeight: '1.45',
    },
  },
  bodyLarge: {
    value: {
      fontFamily: 'body',
      fontSize: '1.125rem', // 18px
      fontWeight: '400',
      lineHeight: '1.65',
    },
  },
  bodyMedium: {
    value: {
      fontFamily: 'body',
      fontSize: '1rem', // 16px
      fontWeight: '400',
      lineHeight: '1.6',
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
      fontSize: { base: '0.875rem', md: '0.9375rem' }, // 14px to 15px
      fontWeight: '600',
      lineHeight: '1.5',
    },
  },
  caption: {
    value: {
      fontFamily: 'body',
      fontSize: { base: '0.8125rem', md: '0.875rem' }, // 13px to 14px
      fontWeight: '400',
      lineHeight: '1.5',
    },
  },
});
