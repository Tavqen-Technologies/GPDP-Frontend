import { defineRecipe } from '@chakra-ui/react';

export const buttonRecipe = defineRecipe({
  base: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '2',
    fontWeight: '700',
    borderRadius: 'lg', // 12px per Jivnara UI Guide
    whiteSpace: 'normal',
    textAlign: 'center',
    lineHeight: '1.35',
    cursor: 'pointer',
    userSelect: 'none',
    transitionProperty: 'transform, background-color, box-shadow, border-color, color',
    transitionDuration: 'fast',
    _focusVisible: {
      outline: '3px solid #0F3D6E',
      outlineOffset: '3px',
    },
    _disabled: {
      bg: '#E7EDF3',
      color: '#64748B',
      backgroundImage: 'none',
      boxShadow: 'none',
      borderColor: 'transparent',
      opacity: 1,
      cursor: 'not-allowed',
      pointerEvents: 'none',
    },
    _loading: {
      opacity: 0.85,
      cursor: 'wait',
    },
  },
  variants: {
    variant: {
      primary: {
        bg: '#0F3D6E',
        color: '#FFFFFF',
        borderWidth: '1px',
        borderColor: 'transparent',
        boxShadow: '0 4px 12px rgba(15, 61, 110, 0.16)',
        _hover: {
          bg: '#0B2E54',
          transform: 'translateY(-1px)',
          boxShadow: '0 6px 16px rgba(15, 61, 110, 0.22)',
        },
        _active: {
          bg: '#08223F',
          transform: 'translateY(0)',
        },
      },
      secondary: {
        bg: '#EBF2F9',
        color: '#0F3D6E',
        borderWidth: '1px',
        borderColor: '#DCE5EE',
        _hover: {
          bg: '#FFF2E6',
          color: '#E65100',
          borderColor: '#F5C496',
          transform: 'translateY(-1px)',
        },
        _active: {
          bg: '#FFF2E6',
          color: '#E65100',
          transform: 'translateY(0)',
        },
      },
      outline: {
        bg: '#FFFFFF',
        color: '#0F3D6E',
        borderWidth: '1px',
        borderColor: '#0F3D6E',
        _hover: {
          bg: '#EBF2F9',
          color: '#0F3D6E',
          borderColor: '#0B2E54',
          transform: 'translateY(-1px)',
        },
        _active: {
          bg: '#FFF2E6',
          color: '#E65100',
          borderColor: '#E65100',
          transform: 'translateY(0)',
        },
      },
      ghost: {
        bg: 'transparent',
        color: '#111827',
        borderWidth: '1px',
        borderColor: 'transparent',
        _hover: {
          bg: '#EBF2F9',
          color: '#0F3D6E',
        },
        _active: {
          bg: '#FFF2E6',
          color: '#E65100',
        },
      },
      danger: {
        bg: '#B91C1C',
        color: '#FFFFFF',
        borderWidth: '1px',
        borderColor: 'transparent',
        boxShadow: 'xs',
        _hover: {
          bg: '#991B1B',
        },
        _active: {
          bg: '#7F1D1D',
        },
      },
      success: {
        bg: '#138808',
        color: '#FFFFFF',
        borderWidth: '1px',
        borderColor: 'transparent',
        boxShadow: 'xs',
        _hover: {
          bg: '#0F6E06',
        },
        _active: {
          bg: '#0C5805',
        },
      },
      link: {
        bg: 'transparent',
        color: '#0F3D6E',
        px: '1',
        minH: 'auto',
        textDecoration: 'underline',
        textUnderlineOffset: '3px',
        _hover: {
          color: '#E65100',
        },
      },
    },
    size: {
      sm: {
        minH: '2.875rem', // 46px minimum button height per Jivnara UI Guide
        px: '3.5',
        py: '2',
        fontSize: '0.875rem',
        _icon: {
          width: '4',
          height: '4',
        },
      },
      md: {
        minH: '2.875rem', // 46px minimum button height
        px: '4.5',
        py: '2.5',
        fontSize: 'md',
        _icon: {
          width: '5',
          height: '5',
        },
      },
      lg: {
        minH: '3rem', // 48px
        px: '5',
        py: '3',
        fontSize: 'md',
        _icon: {
          width: '5',
          height: '5',
        },
      },
      xl: {
        minH: '3.5rem', // 56px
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
