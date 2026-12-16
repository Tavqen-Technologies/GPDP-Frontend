import { defineTokens } from '@chakra-ui/react';

export const zIndex = defineTokens.zIndex({
  base: { value: 0 },
  sticky: { value: 100 },
  header: { value: 200 },
  drawer: { value: 300 },
  modal: { value: 400 },
  popover: { value: 500 },
  toast: { value: 600 },
});
