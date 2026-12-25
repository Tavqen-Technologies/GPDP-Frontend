import { defineRecipe } from '@chakra-ui/react';

export const inputRecipe = defineRecipe({
  base: {
    width: '100%',
    minH: 'inputMinHeight', // 46px
    borderRadius: 'lg', // 12px
    fontFamily: 'body',
    fontSize: 'md',
    lineHeight: '1.55',
    color: '#111827',
    transitionProperty: 'border-color, box-shadow, background-color',
    transitionDuration: 'fast',
    _placeholder: {
      color: '#64748B',
      opacity: 1,
    },
    _hover: {
      borderColor: '#0F3D6E',
    },
    _focusVisible: {
      outline: '3px solid #0F3D6E',
      outlineOffset: '3px',
      borderColor: '#0F3D6E',
    },
    _invalid: {
      borderColor: '#B91C1C',
      _focusVisible: {
        borderColor: '#B91C1C',
        outline: '3px solid #B91C1C',
        outlineOffset: '3px',
      },
    },
    '&[data-status="success"]': {
      borderColor: '#138808',
    },
    _disabled: {
      bg: '#E7EDF3',
      color: '#64748B',
      borderColor: '#DCE5EE',
      cursor: 'not-allowed',
      opacity: 1,
    },
    _readOnly: {
      bg: '#EBF2F9',
      borderColor: '#DCE5EE',
    },
  },
  variants: {
    variant: {
      outline: {
        bg: '#FFFFFF',
        borderWidth: '1px',
        borderColor: '#DCE5EE',
      },
      subtle: {
        bg: '#EBF2F9',
        borderWidth: '1px',
        borderColor: 'transparent',
      },
      flushed: {
        bg: 'transparent',
        borderBottomWidth: '1px',
        borderBottomColor: '#DCE5EE',
        borderRadius: '0',
        px: '0',
      },
    },
    size: {
      sm: {
        minH: '2.875rem',
        px: '3',
        fontSize: 'sm',
      },
      md: {
        minH: 'inputMinHeight',
        px: '3.5',
        fontSize: 'md',
      },
      lg: {
        minH: '3rem',
        px: '4',
        fontSize: 'md',
      },
      xl: {
        minH: '3.5rem',
        px: '4',
        fontSize: 'lg',
      },
    },
  },
  defaultVariants: {
    variant: 'outline',
    size: 'md',
  },
});
