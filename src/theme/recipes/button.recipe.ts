import { defineRecipe } from '@chakra-ui/react';

export const buttonRecipe = defineRecipe({
  base: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '2',
    fontWeight: 'semibold',
    borderRadius: 'md',
    whiteSpace: 'normal',
    textAlign: 'center',
    lineHeight: '1.4',
    cursor: 'pointer',
    userSelect: 'none',
    transitionProperty: 'common',
    transitionDuration: 'fast',
    _focusVisible: {
      outline: 'none',
      boxShadow: 'focusRing',
    },
    _disabled: {
      opacity: 0.55,
      cursor: 'not-allowed',
      pointerEvents: 'none',
    },
    _loading: {
      opacity: 0.75,
      cursor: 'wait',
    },
  },
  variants: {
    variant: {
      primary: {
        bg: 'action.primary',
        color: 'action.primary.fg',
        borderWidth: '1px',
        borderColor: 'transparent',
        _hover: {
          bg: 'action.primary.hover',
        },
        _active: {
          bg: 'action.primary.active',
        },
      },
      secondary: {
        bg: 'action.secondary',
        color: 'action.secondary.fg',
        borderWidth: '1px',
        borderColor: 'transparent',
        _hover: {
          bg: 'action.secondary.hover',
        },
        _active: {
          bg: 'secondary.800',
        },
      },
      outline: {
        bg: 'bg.surface',
        color: 'fg.default',
        borderWidth: '1px',
        borderColor: 'border.strong',
        _hover: {
          bg: 'bg.subtle',
          borderColor: 'primary.600',
        },
        _active: {
          bg: 'primary.50',
        },
      },
      ghost: {
        bg: 'transparent',
        color: 'fg.default',
        borderWidth: '1px',
        borderColor: 'transparent',
        _hover: {
          bg: 'bg.subtle',
        },
        _active: {
          bg: 'neutral.200',
        },
      },
      danger: {
        bg: 'status.error',
        color: 'fg.inverted',
        borderWidth: '1px',
        borderColor: 'transparent',
        _hover: {
          bg: '#991B1B',
        },
        _active: {
          bg: '#7F1D1D',
        },
      },
      success: {
        bg: 'status.success',
        color: 'fg.inverted',
        borderWidth: '1px',
        borderColor: 'transparent',
        _hover: {
          bg: '#166534',
        },
        _active: {
          bg: '#14532D',
        },
      },
      link: {
        bg: 'transparent',
        color: 'action.primary',
        px: '1',
        minH: 'auto',
        textDecoration: 'underline',
        textUnderlineOffset: '3px',
        _hover: {
          color: 'action.primary.hover',
        },
      },
    },
    size: {
      sm: {
        minH: '10',
        px: '3.5',
        py: '2',
        fontSize: '0.9375rem',
        _icon: {
          width: '4',
          height: '4',
        },
      },
      md: {
        minH: 'touchTarget', // 44px comfortable touch target
        px: '4',
        py: '2.5',
        fontSize: 'md',
        _icon: {
          width: '5',
          height: '5',
        },
      },
      lg: {
        minH: '12',
        px: '5',
        py: '3',
        fontSize: 'md',
        _icon: {
          width: '5',
          height: '5',
        },
      },
      xl: {
        minH: '14',
        px: '6',
        py: '3.5',
        fontSize: 'lg',
        _icon: {
          width: '6',
          height: '6',
        },
      },
    },
  },
  defaultVariants: {
    variant: 'primary',
    size: 'md',
  },
});
