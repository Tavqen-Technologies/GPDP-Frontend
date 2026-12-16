import { defineSemanticTokens } from '@chakra-ui/react';

export const semanticColors = defineSemanticTokens.colors({
  bg: {
    DEFAULT: { value: { _light: '{colors.neutral.50}', _dark: '{colors.neutral.950}' } },
    page: { value: { _light: '{colors.neutral.50}', _dark: '{colors.neutral.950}' } },
    surface: { value: { _light: '{colors.neutral.0}', _dark: '{colors.neutral.800}' } },
    panel: { value: { _light: '{colors.neutral.0}', _dark: '{colors.neutral.800}' } },
    subtle: { value: { _light: '{colors.neutral.100}', _dark: '{colors.neutral.700}' } },
    muted: { value: { _light: '{colors.neutral.200}', _dark: '{colors.neutral.700}' } },
    emphasized: { value: { _light: '#E7E1D5', _dark: '{colors.neutral.700}' } },
    inverted: { value: { _light: '{colors.neutral.900}', _dark: '{colors.neutral.50}' } },
  },
  fg: {
    DEFAULT: { value: { _light: '{colors.neutral.900}', _dark: '#E1E3DE' } },
    default: { value: { _light: '{colors.neutral.900}', _dark: '#E1E3DE' } },
    muted: { value: { _light: '{colors.neutral.600}', _dark: '#C0C9BF' } },
    subtle: { value: { _light: '{colors.neutral.500}', _dark: '{colors.neutral.400}' } },
    inverted: { value: { _light: '{colors.neutral.0}', _dark: '{colors.neutral.950}' } },
  },
  border: {
    DEFAULT: { value: { _light: '{colors.neutral.300}', _dark: '#404942' } },
    default: { value: { _light: '{colors.neutral.300}', _dark: '#404942' } },
    strong: { value: { _light: '{colors.neutral.500}', _dark: '{colors.neutral.400}' } },
    emphasized: { value: { _light: '{colors.neutral.500}', _dark: '{colors.neutral.400}' } },
    focus: { value: { _light: '{colors.primary.600}', _dark: '{colors.primary.300}' } },
  },
  action: {
    primary: {
      DEFAULT: { value: { _light: '{colors.primary.600}', _dark: '{colors.primary.300}' } },
      hover: { value: { _light: '{colors.primary.700}', _dark: '{colors.primary.200}' } },
      active: { value: { _light: '{colors.primary.800}', _dark: '{colors.primary.100}' } },
      subtle: { value: { _light: '{colors.primary.50}', _dark: '{colors.primary.800}' } },
      fg: { value: { _light: '{colors.neutral.0}', _dark: '{colors.primary.800}' } },
    },
    secondary: {
      DEFAULT: { value: { _light: '{colors.secondary.600}', _dark: '{colors.secondary.300}' } },
      hover: { value: { _light: '{colors.secondary.700}', _dark: '{colors.secondary.200}' } },
      subtle: { value: { _light: '{colors.secondary.50}', _dark: '{colors.secondary.900}' } },
      fg: { value: { _light: '{colors.secondary.950}', _dark: '{colors.secondary.900}' } },
    },
  },
  status: {
    success: {
      DEFAULT: { value: { _light: '{colors.status.success}', _dark: '#92D5A8' } },
      subtle: { value: { _light: '{colors.status.successSubtle}', _dark: '#1B5E3A' } },
      border: { value: { _light: '{colors.status.successBorder}', _dark: '#2E8B57' } },
      fg: { value: { _light: '#00210F', _dark: '#C2FFD2' } },
    },
    warning: {
      DEFAULT: { value: { _light: '{colors.status.warning}', _dark: '#FFB690' } },
      subtle: { value: { _light: '{colors.status.warningSubtle}', _dark: '#552100' } },
      border: { value: { _light: '{colors.status.warningBorder}', _dark: '#B86B00' } },
      fg: { value: { _light: '#2D1600', _dark: '#FFEEE1' } },
    },
    error: {
      DEFAULT: { value: { _light: '{colors.status.error}', _dark: '#FFB4AB' } },
      subtle: { value: { _light: '{colors.status.errorSubtle}', _dark: '#93000A' } },
      border: { value: { _light: '{colors.status.errorBorder}', _dark: '#B3261E' } },
      fg: { value: { _light: '#410001', _dark: '#FFDAD6' } },
    },
    info: {
      DEFAULT: { value: { _light: '{colors.status.info}', _dark: '#93C5FD' } },
      subtle: { value: { _light: '{colors.status.infoSubtle}', _dark: '#001D36' } },
      border: { value: { _light: '{colors.status.infoBorder}', _dark: '#1769AA' } },
      fg: { value: { _light: '#001D36', _dark: '#D1E4FF' } },
    },
    neutral: {
      DEFAULT: { value: { _light: '{colors.neutral.500}', _dark: '{colors.neutral.300}' } },
      subtle: { value: { _light: '{colors.neutral.200}', _dark: '{colors.neutral.800}' } },
      border: { value: { _light: '{colors.neutral.300}', _dark: '#404942' } },
      fg: { value: { _light: '{colors.neutral.900}', _dark: '#E1E3DE' } },
    },
  },
});
