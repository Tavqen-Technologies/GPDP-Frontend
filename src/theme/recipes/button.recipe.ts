import { defineRecipe } from '@chakra-ui/react';

export const buttonRecipe = defineRecipe({
  base: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '2',
    fontWeight: '700',
    borderRadius: 'md',
    whiteSpace: 'normal',
    textAlign: 'center',
    lineHeight: '1.35',
    cursor: 'pointer',
    userSelect: 'none',
    transitionProperty: 'transform, background-color, box-shadow, border-color, color',
    transitionDuration: 'fast',
    _focusVisible: {
      outline: '3px solid #1E3A5F',
      outlineOffset: '3px',
    },
    _disabled: {
      bg: '#F9FAFB',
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
        bg: '#9A5B25',
        backgroundImage: 'none',
        color: '#FFFFFF',
        borderWidth: '1px',
        borderColor: 'transparent',
        boxShadow: 'none',
        _hover: {
          bg: '#7C451B',
          backgroundImage: 'none',
        },
        _active: {
          bg: '#613616',
          backgroundImage: 'none',
          transform: 'translateY(0)',
        },
      },
      secondary: {
        bg: '#FFF0DB',
        color: '#7C451B',
        borderWidth: '1px',
        borderColor: 'transparent',
        _hover: {
          bg: '#FFE5C1',
          color: '#613616',
        },
        _active: {
          bg: '#FFD49A',
          transform: 'translateY(0)',
        },
      },
      outline: {
        bg: '#FFFFFF',
        color: '#9A5B25',
        borderWidth: '1px',
        borderColor: '#E5E7EB',
        _hover: {
          bg: '#F8FAFC',
          color: '#7C451B',
          borderColor: '#9A5B25',
        },
        _active: {
          bg: '#FFF0DB',
          color: '#7C451B',
          transform: 'translateY(0)',
        },
      },
      ghost: {
        bg: 'transparent',
        color: '#475569',
        borderWidth: '1px',
        borderColor: 'transparent',
        _hover: {
          bg: '#F8FAFC',
          color: '#9A5B25',
        },
        _active: {
          bg: '#FFF0DB',
          color: '#7C451B',
        },
      },
      danger: {
        bg: '#C0392B',
        color: '#FFFFFF',
        borderWidth: '1px',
        borderColor: 'transparent',
        boxShadow: 'xs',
        _hover: {
          bg: '#A93226',
        },
        _active: {
          bg: '#922B21',
        },
      },
      success: {
        bg: '#2E7D32',
        color: '#FFFFFF',
        borderWidth: '1px',
        borderColor: 'transparent',
        boxShadow: 'xs',
        _hover: {
          bg: '#256628',
        },
        _active: {
          bg: '#1C5221',
        },
      },
      link: {
        bg: 'transparent',
        color: '#9A5B25',
        px: '1',
        minH: 'auto',
        textDecoration: 'underline',
        textUnderlineOffset: '3px',
        _hover: {
          color: '#7C451B',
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
