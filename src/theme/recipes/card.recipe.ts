import { defineSlotRecipe } from '@chakra-ui/react';

export const cardSlotRecipe = defineSlotRecipe({
  slots: ['root', 'header', 'body', 'footer', 'title', 'description'],
  base: {
    root: {
      display: 'flex',
      flexDirection: 'column',
      bg: 'bg.surface',
      color: 'fg.default',
      borderRadius: 'lg',
      borderWidth: '1px',
      borderColor: 'border.default',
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
      fontWeight: 'semibold',
      color: 'fg.default',
      lineHeight: '1.4',
    },
    description: {
      color: 'fg.muted',
      fontSize: 'sm',
      lineHeight: '1.55',
    },
  },
  variants: {
    size: {
      sm: {
        root: { '--card-padding': 'spacing.4' },
        title: { fontSize: 'md' },
      },
      md: {
        root: { '--card-padding': 'spacing.5' },
        title: { fontSize: 'lg' },
      },
      lg: {
        root: { '--card-padding': 'spacing.6' },
        title: { fontSize: 'h4Desktop' },
      },
    },
    variant: {
      elevated: {
        root: {
          bg: 'bg.surface',
          borderColor: 'border.default',
          boxShadow: 'sm',
        },
      },
      outline: {
        root: {
          bg: 'bg.surface',
          borderColor: 'border.default',
          boxShadow: 'card',
        },
      },
      subtle: {
        root: {
          bg: 'bg.subtle',
          borderColor: 'transparent',
          boxShadow: 'none',
        },
      },
      interactive: {
        root: {
          bg: 'bg.surface',
          borderColor: 'border.default',
          boxShadow: 'card',
          cursor: 'pointer',
          _hover: {
            borderColor: 'primary.500',
            boxShadow: 'cardHover',
          },
          _focusVisible: {
            outline: 'none',
            borderColor: 'border.focus',
            boxShadow: 'focusRing',
          },
          _active: {
            bg: 'bg.subtle',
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
