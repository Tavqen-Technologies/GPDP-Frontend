import { defineSlotRecipe } from '@chakra-ui/react';

export const selectSlotRecipe = defineSlotRecipe({
  slots: [
    'root',
    'label',
    'control',
    'trigger',
    'valueText',
    'clearTrigger',
    'indicatorGroup',
    'indicator',
    'positioner',
    'content',
    'list',
    'item',
    'itemText',
    'itemIndicator',
    'itemGroup',
    'itemGroupLabel',
  ],
  base: {
    label: {
      fontSize: 'sm',
      fontWeight: 'semibold',
      color: 'fg.default',
      mb: '1.5',
    },
    trigger: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      width: '100%',
      minH: 'inputMinHeight',
      px: '3.5',
      bg: 'bg.surface',
      borderWidth: '1px',
      borderColor: 'border.default',
      borderRadius: 'md',
      fontSize: 'md',
      color: 'fg.default',
      _hover: {
        borderColor: 'border.strong',
      },
      _focusVisible: {
        outline: 'none',
        borderColor: 'border.focus',
        boxShadow: 'focusRing',
      },
      _invalid: {
        borderColor: 'status.error',
      },
      _disabled: {
        bg: 'bg.subtle',
        color: 'fg.subtle',
        cursor: 'not-allowed',
      },
    },
    positioner: {
      zIndex: 'modalDropdown',
    },
    content: {
      bg: 'bg.surface',
      borderWidth: '1px',
      borderColor: 'border.default',
      borderRadius: 'md',
      boxShadow: 'lg',
      p: '1.5',
      zIndex: 'modalDropdown',
      maxH: '260px',
      overflowY: 'auto',
    },
    item: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      minH: '10',
      px: '3',
      py: '2',
      borderRadius: 'sm',
      fontSize: 'md',
      color: 'fg.default',
      cursor: 'pointer',
      _highlighted: {
        bg: 'action.primary.subtle',
        color: 'fg.default',
      },
    },
  },
  variants: {
    size: {
      sm: {
        trigger: { minH: '10', fontSize: 'sm', px: '3' },
        item: { fontSize: 'sm' },
      },
      md: {
        trigger: { minH: 'inputMinHeight', fontSize: 'md', px: '3.5' },
        item: { fontSize: 'md' },
      },
      lg: {
        trigger: { minH: '12', fontSize: 'md', px: '4' },
        item: { fontSize: 'md' },
      },
    },
  },
  defaultVariants: {
    size: 'md',
  },
});
