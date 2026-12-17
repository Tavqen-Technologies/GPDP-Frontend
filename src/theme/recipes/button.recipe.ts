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
      outline: '3px solid #1263AC',
      outlineOffset: '3px',
    },
    _disabled: {
      bg: '#EDF1F5',
      color: '#596575',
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
        bg: '#075A95',
        backgroundImage: 'linear-gradient(135deg, #1769C2, #075A95)',
        color: '#FFFFFF',
        borderWidth: '1px',
        borderColor: 'transparent',
        boxShadow: '0 4px 12px rgba(7, 90, 149, 0.18)',
        _hover: {
          bg: '#064979',
          backgroundImage: 'linear-gradient(135deg, #075A95, #064979)',
          transform: 'translateY(-1px)',
          boxShadow: '0 6px 16px rgba(7, 90, 149, 0.24)',
        },
        _active: {
          bg: '#07355A',
          backgroundImage: 'none',
          transform: 'translateY(0)',
        },
      },
      secondary: {
        bg: '#E4F3FF',
        color: '#075A95',
        borderWidth: '1px',
        borderColor: 'transparent',
        _hover: {
          bg: '#DFE8FF',
          color: '#174D88',
          transform: 'translateY(-1px)',
        },
        _active: {
          bg: '#CFE2FF',
          transform: 'translateY(0)',
        },
      },
      outline: {
        bg: '#FFFFFF',
        color: '#195FC1',
        borderWidth: '1px',
        borderColor: '#5288E8',
        _hover: {
          bg: '#F6FAFD',
          color: '#075A95',
          borderColor: '#075A95',
          transform: 'translateY(-1px)',
        },
        _active: {
          bg: '#DFE8FF',
          color: '#174D88',
          transform: 'translateY(0)',
        },
      },
      ghost: {
        bg: 'transparent',
        color: '#344553',
        borderWidth: '1px',
        borderColor: 'transparent',
        _hover: {
          bg: '#F6FAFD',
          color: '#075A95',
        },
        _active: {
          bg: '#DFE8FF',
          color: '#174D88',
        },
      },
      danger: {
        bg: '#AE1633',
        color: '#FFFFFF',
        borderWidth: '1px',
        borderColor: 'transparent',
        boxShadow: 'xs',
        _hover: {
          bg: '#8F1129',
        },
        _active: {
          bg: '#730D20',
        },
      },
      success: {
        bg: '#19663D',
        color: '#FFFFFF',
        borderWidth: '1px',
        borderColor: 'transparent',
        boxShadow: 'xs',
        _hover: {
          bg: '#145231',
        },
        _active: {
          bg: '#0E3D24',
        },
      },
      link: {
        bg: 'transparent',
        color: '#075A95',
        px: '1',
        minH: 'auto',
        textDecoration: 'underline',
        textUnderlineOffset: '3px',
        _hover: {
          color: '#064979',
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
