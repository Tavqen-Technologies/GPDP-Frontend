import { defineRecipe } from '@chakra-ui/react';

export const inputRecipe = defineRecipe({
  base: {
    width: '100%',
    minH: 'inputMinHeight', // 46px
    borderRadius: 'lg', // 12px
    fontFamily: 'body',
    fontSize: 'md',
    lineHeight: '1.55',
    color: '#191D20',
    transitionProperty: 'border-color, box-shadow, background-color',
    transitionDuration: 'fast',
    _placeholder: {
      color: '#566779',
      opacity: 1,
    },
    _hover: {
      borderColor: '#075A95',
    },
    _focusVisible: {
      outline: '3px solid #1263AC',
      outlineOffset: '3px',
      borderColor: '#1263AC',
    },
    _invalid: {
      borderColor: '#AE1633',
      _focusVisible: {
        borderColor: '#AE1633',
        outline: '3px solid #AE1633',
        outlineOffset: '3px',
      },
    },
    '&[data-status="success"]': {
      borderColor: '#19663D',
    },
    _disabled: {
      bg: '#EDF1F5',
      color: '#596575',
      borderColor: '#D7E1EB',
      cursor: 'not-allowed',
      opacity: 1,
    },
    _readOnly: {
      bg: '#F6FAFD',
      borderColor: '#D7E1EB',
    },
  },
  variants: {
    variant: {
      outline: {
        bg: '#FFFFFF',
        borderWidth: '1px',
        borderColor: '#D7E1EB',
      },
      subtle: {
        bg: '#F6FAFD',
        borderWidth: '1px',
        borderColor: 'transparent',
      },
      flushed: {
        bg: 'transparent',
        borderBottomWidth: '1px',
        borderBottomColor: '#D7E1EB',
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
