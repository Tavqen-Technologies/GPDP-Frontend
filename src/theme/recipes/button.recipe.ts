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
    transitionProperty: 'common',
    transitionDuration: 'fast',
    _focusVisible: {
      outline: '3px solid #1263AC',
      outlineOffset: '3px',
    },
    _disabled: {
      bg: '#EDF1F5',
      color: '#596575',
      borderColor: 'transparent',
      opacity: 1,
      cursor: 'not-allowed',
      pointerEvents: 'none',
    },
    _loading: {
      opacity: 0.8,
      cursor: 'wait',
    },
  },
  variants: {
    variant: {
      primary: {
        bg: '#075A95',
        color: '#FFFFFF',
        borderWidth: '1px',
        borderColor: 'transparent',
        boxShadow: 'xs',
        _hover: {
          bg: '#064979',
        },
        _active: {
          bg: '#07355A',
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
        },
        _active: {
          bg: '#CFE2FF',
        },
      },
      outline: {
        bg: '#FFFFFF',
        color: '#344553',
        borderWidth: '1px',
        borderColor: '#D7E1EB',
        _hover: {
          bg: '#F6FAFD',
          color: '#075A95',
          borderColor: '#075A95',
        },
        _active: {
          bg: '#DFE8FF',
          color: '#174D88',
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
