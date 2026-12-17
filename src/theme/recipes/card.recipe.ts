import { defineSlotRecipe } from '@chakra-ui/react';

export const cardSlotRecipe = defineSlotRecipe({
  slots: ['root', 'header', 'body', 'footer', 'title', 'description'],
  base: {
    root: {
      display: 'flex',
      flexDirection: 'column',
      bg: '#FFFFFF',
      color: '#344553',
      borderRadius: 'xl', // 18px
      borderWidth: '1px',
      borderColor: '#E6EDF4',
      overflow: 'hidden',
      transitionProperty: 'box-shadow, border-color, background-color',
      transitionDuration: 'normal',
    },
    header: {
      display: 'flex',
      flexDirection: 'column',
      gap: '1.5',
      px: 'var(--card-padding)',
      pt: 'var(--card-padding)',
    },
    body: {
      display: 'flex',
      flexDirection: 'column',
      flex: '1',
      p: 'var(--card-padding)',
    },
    footer: {
      display: 'flex',
      alignItems: 'center',
      gap: '3',
      px: 'var(--card-padding)',
      pb: 'var(--card-padding)',
    },
    title: {
      fontFamily: 'heading',
      fontWeight: '700',
      color: '#191D20',
      lineHeight: '1.35',
    },
    description: {
      color: '#566779',
      fontSize: 'sm',
      lineHeight: '1.55',
    },
  },
  variants: {
    size: {
      sm: {
        root: { '--card-padding': '14px' },
        title: { fontSize: 'md' },
      },
      md: {
        root: { '--card-padding': { base: '14px', md: '20px' } },
        title: { fontSize: 'h3Desktop' },
      },
      lg: {
        root: { '--card-padding': { base: '16px', md: '24px' } },
        title: { fontSize: 'h2Desktop' },
      },
    },
    variant: {
      elevated: {
        root: {
          bg: '#FFFFFF',
          borderColor: '#E6EDF4',
          boxShadow: 'card',
        },
      },
      outline: {
        root: {
          bg: '#FFFFFF',
          borderColor: '#E6EDF4',
          boxShadow: 'card',
        },
      },
      subtle: {
        root: {
          bg: '#F6FAFD',
          borderColor: '#D7E1EB',
          boxShadow: 'none',
        },
      },
      interactive: {
        root: {
          bg: '#FFFFFF',
          borderColor: '#E6EDF4',
          boxShadow: 'card',
          cursor: 'pointer',
          _hover: {
            borderColor: '#075A95',
            boxShadow: 'cardHover',
          },
          _focusVisible: {
            outline: '3px solid #1263AC',
            outlineOffset: '3px',
          },
          _active: {
            bg: '#F6FAFD',
          },
        },
      },
    },
  },
  defaultVariants: {
    size: 'md',
    variant: 'outline',
  },
});
