import { defineSlotRecipe } from '@chakra-ui/react';

export const switchSlotRecipe = defineSlotRecipe({
  slots: ['root', 'control', 'thumb', 'label', 'indicator'],
  base: {
    root: {
      display: 'inline-flex',
      alignItems: 'center',
      minH: 'touchTarget',
      gap: '2.5',
      cursor: 'pointer',
    },
    control: {
      borderRadius: 'full',
      bg: 'neutral.300',
      transitionProperty: 'background-color',
      transitionDuration: 'fast',
      _focusVisible: {
        outline: 'none',
        boxShadow: 'focusRing',
      },
      _checked: {
        bg: 'action.primary',
      },
    },
    thumb: {
      bg: 'bg.surface',
      borderRadius: 'full',
      boxShadow: 'xs',
    },
    label: {
      fontSize: 'md',
      color: 'fg.default',
    },
  },
});
