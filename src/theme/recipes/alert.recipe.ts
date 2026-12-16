import { defineSlotRecipe } from '@chakra-ui/react';

export const alertSlotRecipe = defineSlotRecipe({
  slots: ['root', 'indicator', 'content', 'title', 'description'],
  base: {
    root: {
      display: 'flex',
      alignItems: 'flex-start',
      gap: '3',
      p: '4',
      borderRadius: 'md',
      borderWidth: '1px',
      width: '100%',
    },
    indicator: {
      flexShrink: 0,
      mt: '0.5',
    },
    title: {
      fontFamily: 'heading',
      fontWeight: 'semibold',
      fontSize: 'md',
      lineHeight: '1.4',
    },
    description: {
      fontSize: 'sm',
      lineHeight: '1.55',
    },
  },
  variants: {
    status: {
      info: {
        root: {
          bg: 'status.info.subtle',
          borderColor: 'status.info.border',
          color: 'status.info.fg',
        },
      },
      success: {
        root: {
          bg: 'status.success.subtle',
          borderColor: 'status.success.border',
          color: 'status.success.fg',
        },
      },
      warning: {
        root: {
          bg: 'status.warning.subtle',
          borderColor: 'status.warning.border',
          color: 'status.warning.fg',
        },
      },
      error: {
        root: {
          bg: 'status.error.subtle',
          borderColor: 'status.error.border',
          color: 'status.error.fg',
        },
      },
      neutral: {
        root: {
          bg: 'status.neutral.subtle',
          borderColor: 'status.neutral.border',
          color: 'status.neutral.fg',
        },
      },
    },
  },
  defaultVariants: {
    status: 'info',
  },
});
