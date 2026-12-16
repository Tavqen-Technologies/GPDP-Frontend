import { defineTokens } from '@chakra-ui/react';

export const shadows = defineTokens.shadows({
  xs: { value: '0 1px 2px 0 rgba(15, 23, 42, 0.05)' },
  sm: { value: '0 1px 3px 0 rgba(15, 23, 42, 0.08), 0 1px 2px -1px rgba(15, 23, 42, 0.05)' },
  md: { value: '0 4px 6px -1px rgba(15, 23, 42, 0.08), 0 2px 4px -2px rgba(15, 23, 42, 0.05)' },
  lg: { value: '0 10px 15px -3px rgba(15, 23, 42, 0.08), 0 4px 6px -4px rgba(15, 23, 42, 0.04)' },
  overlay: {
    value: '0 20px 25px -5px rgba(15, 23, 42, 0.12), 0 8px 10px -6px rgba(15, 23, 42, 0.08)',
  },
  focus: { value: '0 0 0 3px rgba(37, 99, 235, 0.35)' },
});
