import { defineSlotRecipe } from '@chakra-ui/react';

export const fieldSlotRecipe = defineSlotRecipe({
  slots: [
    'root',
    'label',
    'input',
    'textarea',
    'select',
    'helperText',
    'errorText',
    'requiredIndicator',
  ],
  base: {
    root: {
      display: 'flex',
      width: '100%',
      position: 'relative',
      gap: '1.5',
    },
    label: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: '1',
      textStyle: 'label',
      color: 'fg.default',
      userSelect: 'none',
    },
    helperText: {
      textStyle: 'caption',
      color: 'fg.muted',
    },
    errorText: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: '1',
      textStyle: 'caption',
      fontWeight: 'medium',
      color: 'status.error',
    },
    requiredIndicator: {
      color: 'status.error',
      fontWeight: 'bold',
    },
  },
});
