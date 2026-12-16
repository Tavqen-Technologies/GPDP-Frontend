import { defineSlotRecipe } from '@chakra-ui/react';

export const radioGroupSlotRecipe = defineSlotRecipe({
  slots: [
    'root',
    'label',
    'item',
    'itemControl',
    'itemIndicator',
    'indicator',
    'itemText',
    'itemAddon',
  ],
  base: {
    label: {
      textStyle: 'label',
      color: 'fg.default',
      mb: '2',
    },
    item: {
      display: 'inline-flex',
      alignItems: 'center',
      minH: 'touchTarget',
      gap: '2.5',
      cursor: 'pointer',
      _disabled: {
        opacity: 0.6,
        cursor: 'not-allowed',
      },
    },
    itemControl: {
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 'full',
      borderWidth: '1.5px',
      borderColor: 'border.strong',
      bg: 'bg.surface',
      flexShrink: 0,
      _focusVisible: {
        outline: 'none',
        boxShadow: 'focusRing',
      },
      _checked: {
        borderColor: 'action.primary',
        bg: 'action.primary',
        color: 'action.primary.fg',
      },
    },
    itemText: {
      fontSize: 'md',
      lineHeight: '1.5',
      color: 'fg.default',
    },
  },
  variants: {
    size: {
      sm: {
        itemControl: { boxSize: '4' },
        itemText: { fontSize: 'sm' },
      },
      md: {
        itemControl: { boxSize: '5' },
        itemText: { fontSize: 'md' },
      },
      lg: {
        itemControl: { boxSize: '6' },
        itemText: { fontSize: 'lg' },
      },
    },
  },
  defaultVariants: {
    size: 'md',
  },
});
