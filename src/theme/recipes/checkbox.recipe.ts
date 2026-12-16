import { defineSlotRecipe } from '@chakra-ui/react';

export const checkboxSlotRecipe = defineSlotRecipe({
  slots: ['root', 'control', 'indicator', 'label', 'group'],
  base: {
    root: {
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
    control: {
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
      borderRadius: 'sm',
      borderWidth: '1.5px',
      borderColor: 'border.strong',
      bg: 'bg.surface',
      transitionProperty: 'background-color, border-color, box-shadow',
      transitionDuration: 'fast',
      _focusVisible: {
        outline: 'none',
        boxShadow: 'focusRing',
      },
      '&:is([data-state=checked], [data-state=indeterminate])': {
        bg: 'action.primary',
        borderColor: 'action.primary',
        color: 'action.primary.fg',
      },
    },
    label: {
      fontSize: 'md',
      lineHeight: '1.5',
      color: 'fg.default',
    },
  },
  variants: {
    size: {
      sm: {
        control: { boxSize: '4' },
        label: { fontSize: 'sm' },
      },
      md: {
        control: { boxSize: '5' },
        label: { fontSize: 'md' },
      },
      lg: {
        control: { boxSize: '6' },
        label: { fontSize: 'lg' },
      },
    },
  },
  defaultVariants: {
    size: 'md',
  },
});
