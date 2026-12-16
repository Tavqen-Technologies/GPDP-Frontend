import { defineRecipe } from '@chakra-ui/react';

export const textareaRecipe = defineRecipe({
  base: {
    width: '100%',
    minH: '24',
    borderRadius: 'md',
    fontFamily: 'body',
    fontSize: 'md',
    lineHeight: '1.6',
    color: 'fg.default',
    transitionProperty: 'border-color, box-shadow, background-color',
    transitionDuration: 'fast',
    _placeholder: {
      color: 'fg.subtle',
      opacity: 1,
    },
    _hover: {
      borderColor: 'border.strong',
    },
    _focusVisible: {
      outline: 'none',
      borderColor: 'border.focus',
      boxShadow: 'focusRing',
    },
    _invalid: {
      borderColor: 'status.error',
      _focusVisible: {
        borderColor: 'status.error',
        boxShadow: '0 0 0 3px rgba(185, 28, 28, 0.25)',
      },
    },
    '&[data-status="success"]': {
      borderColor: 'status.success',
    },
    _disabled: {
      bg: 'bg.subtle',
      color: 'fg.subtle',
      cursor: 'not-allowed',
      opacity: 0.75,
    },
    _readOnly: {
      bg: 'bg.muted',
    },
  },
  variants: {
    variant: {
      outline: {
        bg: 'bg.surface',
        borderWidth: '1px',
        borderColor: 'border.default',
      },
      subtle: {
        bg: 'bg.subtle',
        borderWidth: '1px',
        borderColor: 'transparent',
      },
      flushed: {
        bg: 'transparent',
        borderBottomWidth: '1px',
        borderBottomColor: 'border.default',
        borderRadius: '0',
        px: '0',
      },
    },
    size: {
      sm: {
        px: '3',
        py: '2',
        fontSize: 'sm',
      },
      md: {
        px: '3.5',
        py: '2.5',
        fontSize: 'md',
      },
      lg: {
        px: '4',
        py: '3',
        fontSize: 'md',
      },
    },
  },
  defaultVariants: {
    variant: 'outline',
    size: 'md',
  },
});
