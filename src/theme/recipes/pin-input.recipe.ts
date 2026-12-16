import { defineSlotRecipe } from '@chakra-ui/react';

export const pinInputSlotRecipe = defineSlotRecipe({
  slots: ['root', 'label', 'control', 'input'],
  base: {
    control: {
      display: 'flex',
      alignItems: 'center',
      gap: '2',
    },
    input: {
      width: 'touchTarget', // 44px square touch-friendly OTP box
      height: 'touchTarget',
      textAlign: 'center',
      fontSize: 'lg',
      fontWeight: 'semibold',
      borderRadius: 'md',
      borderWidth: '1.5px',
      borderColor: 'border.default',
      bg: 'bg.surface',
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
    },
  },
});
