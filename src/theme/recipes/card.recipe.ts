import { defineSlotRecipe } from '@chakra-ui/react';

export const cardSlotRecipe = defineSlotRecipe({
  slots: ['root', 'header', 'body', 'footer', 'title', 'description'],
  base: {
    root: {
      display: 'flex',
      flexDirection: 'column',
      bg: '#FFFFFF',
      color: '#111827',
      borderRadius: 'xl', // 18px
      borderWidth: '1px',
      borderColor: '#DCE5EE',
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
      color: '#0F3D6E',
      lineHeight: '1.35',
    },
    description: {
      color: '#64748B',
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
          borderColor: '#DCE5EE',
          boxShadow: 'card',
        },
      },
      outline: {
        root: {
          bg: '#FFFFFF',
          borderColor: '#DCE5EE',
          boxShadow: 'card',
        },
      },
      subtle: {
        root: {
          bg: '#EBF2F9',
          borderColor: '#DCE5EE',
          boxShadow: 'none',
        },
      },
      interactive: {
        root: {
          bg: '#FFFFFF',
          borderColor: '#DCE5EE',
          boxShadow: 'card',
          cursor: 'pointer',
          _hover: {
            borderColor: '#0F3D6E',
            boxShadow: 'cardHover',
          },
          _focusVisible: {
            outline: '3px solid #0F3D6E',
            outlineOffset: '3px',
          },
          _active: {
            bg: '#EBF2F9',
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
