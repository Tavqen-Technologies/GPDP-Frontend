import { defineTextStyles } from '@chakra-ui/react';

export const textStyles = defineTextStyles({
  display: {
    value: {
      fontFamily: 'heading',
      fontSize: { base: '1.75rem', md: '2.25rem' }, // 28px mobile, 36px desktop
      fontWeight: '700',
      lineHeight: '1.42',
      letterSpacing: '-0.01em',
    },
  },
  heading1: {
    value: {
      fontFamily: 'heading',
      fontSize: { base: '1.5rem', md: '1.875rem' }, // 24px mobile, 30px desktop
      fontWeight: '700',
      lineHeight: '1.45',
    },
  },
  heading2: {
    value: {
      fontFamily: 'heading',
      fontSize: { base: '1.25rem', md: '1.5rem' }, // 20px mobile, 24px desktop
      fontWeight: '600',
      lineHeight: '1.45',
    },
  },
  heading3: {
    value: {
      fontFamily: 'heading',
      fontSize: { base: '1.1875rem', md: '1.375rem' }, // 19px mobile, 22px desktop
      fontWeight: '600',
      lineHeight: '1.48',
    },
  },
  heading4: {
    value: {
      fontFamily: 'heading',
      fontSize: { base: '1rem', md: '1.125rem' }, // 16px mobile, 18px desktop
      fontWeight: '600',
      lineHeight: '1.5',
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
      fontSize: '0.9375rem', // 15px
      fontWeight: '600',
      lineHeight: '1.5',
    },
  },
  caption: {
    value: {
      fontFamily: 'body',
      fontSize: '0.875rem', // 14px metadata
      fontWeight: '400',
      lineHeight: '1.5',
    },
  },
});
