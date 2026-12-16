import { defineRecipe } from '@chakra-ui/react';

export const badgeRecipe = defineRecipe({
  base: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '1.5',
    borderRadius: 'full',
    fontWeight: 'semibold',
    lineHeight: '1.3',
    whiteSpace: 'nowrap',
    borderWidth: '1px',
  },
  variants: {
    variant: {
      solid: {
        bg: 'action.primary',
        color: 'action.primary.fg',
        borderColor: 'transparent',
      },
      subtle: {
        bg: 'bg.subtle',
        color: 'fg.default',
        borderColor: 'border.default',
      },
      outline: {
        bg: 'transparent',
        color: 'fg.default',
        borderColor: 'border.strong',
      },
      success: {
        bg: 'status.success.subtle',
        color: 'status.success.fg',
        borderColor: 'status.success.border',
      },
      warning: {
        bg: 'status.warning.subtle',
        color: 'status.warning.fg',
        borderColor: 'status.warning.border',
      },
      error: {
        bg: 'status.error.subtle',
        color: 'status.error.fg',
        borderColor: 'status.error.border',
      },
      info: {
        bg: 'status.info.subtle',
        color: 'status.info.fg',
        borderColor: 'status.info.border',
      },
      neutral: {
        bg: 'status.neutral.subtle',
        color: 'status.neutral.fg',
        borderColor: 'status.neutral.border',
      },
    },
    size: {
      sm: {
        px: '2.5',
        py: '0.5',
        fontSize: 'caption',
      },
      md: {
        px: '3',
        py: '1',
        fontSize: 'sm',
      },
      lg: {
        px: '3.5',
        py: '1.5',
        fontSize: 'sm',
      },
    },
  },
  defaultVariants: {
    variant: 'subtle',
    size: 'md',
  },
});
