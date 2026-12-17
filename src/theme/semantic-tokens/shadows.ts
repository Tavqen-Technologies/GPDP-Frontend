import { defineSemanticTokens } from '@chakra-ui/react';

export const semanticShadows = defineSemanticTokens.shadows({
  card: {
    value: { _light: '{shadows.sm}', _dark: '{shadows.sm}' },
  },
  cardHover: {
    value: { _light: '{shadows.md}', _dark: '{shadows.md}' },
  },
  panel: {
    value: { _light: '{shadows.xs}', _dark: '{shadows.xs}' },
  },
  overlay: {
    value: { _light: '{shadows.overlay}', _dark: '{shadows.overlay}' },
  },
  bottomNav: {
    value: { _light: '{shadows.bottomNav}', _dark: '{shadows.bottomNav}' },
  },
  focusRing: {
    value: { _light: '{shadows.focus}', _dark: '{shadows.focus}' },
  },
});
