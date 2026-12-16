import { defineTokens } from '@chakra-ui/react';

export const durations = defineTokens.durations({
  fast: { value: '100ms' },
  normal: { value: '200ms' },
  slow: { value: '300ms' },
});

export const easings = defineTokens.easings({
  standard: { value: 'cubic-bezier(0.2, 0, 0, 1)' },
  enter: { value: 'cubic-bezier(0, 0, 0.2, 1)' },
  exit: { value: 'cubic-bezier(0.4, 0, 1, 1)' },
});
