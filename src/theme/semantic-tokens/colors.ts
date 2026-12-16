import { defineSemanticTokens } from '@chakra-ui/react';

export const semanticColors = defineSemanticTokens.colors({
  bg: {
    DEFAULT: { value: { _light: '{colors.neutral.50}', _dark: '{colors.neutral.950}' } },
    page: { value: { _light: '{colors.neutral.50}', _dark: '{colors.neutral.950}' } },
    surface: { value: { _light: '{colors.neutral.0}', _dark: '{colors.neutral.900}' } },
    panel: { value: { _light: '{colors.neutral.0}', _dark: '{colors.neutral.900}' } },
    subtle: { value: { _light: '{colors.neutral.100}', _dark: '{colors.neutral.800}' } },
    muted: { value: { _light: '{colors.neutral.50}', _dark: '{colors.neutral.800}' } },
    emphasized: { value: { _light: '{colors.neutral.200}', _dark: '{colors.neutral.700}' } },
    inverted: { value: { _light: '{colors.neutral.900}', _dark: '{colors.neutral.0}' } },
  },
  fg: {
    DEFAULT: { value: { _light: '{colors.neutral.900}', _dark: '{colors.neutral.50}' } },
    default: { value: { _light: '{colors.neutral.900}', _dark: '{colors.neutral.50}' } },
    muted: { value: { _light: '{colors.neutral.600}', _dark: '{colors.neutral.300}' } },
    subtle: { value: { _light: '{colors.neutral.500}', _dark: '{colors.neutral.400}' } },
    inverted: { value: { _light: '{colors.neutral.0}', _dark: '{colors.neutral.900}' } },
  },
  border: {
    DEFAULT: { value: { _light: '{colors.neutral.200}', _dark: '{colors.neutral.700}' } },
    default: { value: { _light: '{colors.neutral.200}', _dark: '{colors.neutral.700}' } },
    strong: { value: { _light: '{colors.neutral.400}', _dark: '{colors.neutral.500}' } },
    emphasized: { value: { _light: '{colors.neutral.400}', _dark: '{colors.neutral.500}' } },
    focus: { value: { _light: '{colors.primary.600}', _dark: '{colors.primary.400}' } },
  },
  action: {
    primary: {
      DEFAULT: { value: { _light: '{colors.primary.600}', _dark: '{colors.primary.500}' } },
      hover: { value: { _light: '{colors.primary.700}', _dark: '{colors.primary.400}' } },
      active: { value: { _light: '{colors.primary.800}', _dark: '{colors.primary.300}' } },
      subtle: { value: { _light: '{colors.primary.50}', _dark: '{colors.primary.950}' } },
      fg: { value: { _light: '{colors.neutral.0}', _dark: '{colors.neutral.0}' } },
    },
    secondary: {
      DEFAULT: { value: { _light: '{colors.secondary.700}', _dark: '{colors.secondary.500}' } },
      hover: { value: { _light: '{colors.secondary.800}', _dark: '{colors.secondary.400}' } },
      subtle: { value: { _light: '{colors.secondary.100}', _dark: '{colors.secondary.900}' } },
      fg: { value: { _light: '{colors.neutral.0}', _dark: '{colors.neutral.0}' } },
    },
  },
  status: {
    success: {
      DEFAULT: { value: { _light: '{colors.status.success}', _dark: '#22C55E' } },
      subtle: { value: { _light: '{colors.status.successSubtle}', _dark: '#14532D' } },
      border: { value: { _light: '{colors.status.successBorder}', _dark: '#166534' } },
      fg: { value: { _light: '#14532D', _dark: '#DCFCE7' } },
    },
    warning: {
      DEFAULT: { value: { _light: '{colors.status.warning}', _dark: '#F59E0B' } },
      subtle: { value: { _light: '{colors.status.warningSubtle}', _dark: '#78350F' } },
      border: { value: { _light: '{colors.status.warningBorder}', _dark: '#92400E' } },
      fg: { value: { _light: '#78350F', _dark: '#FEF3C7' } },
    },
    error: {
      DEFAULT: { value: { _light: '{colors.status.error}', _dark: '#EF4444' } },
      subtle: { value: { _light: '{colors.status.errorSubtle}', _dark: '#7F1D1D' } },
      border: { value: { _light: '{colors.status.errorBorder}', _dark: '#991B1B' } },
      fg: { value: { _light: '#7F1D1D', _dark: '#FEE2E2' } },
    },
    info: {
      DEFAULT: { value: { _light: '{colors.status.info}', _dark: '#60A5FA' } },
      subtle: { value: { _light: '{colors.status.infoSubtle}', _dark: '#1E3A8A' } },
      border: { value: { _light: '{colors.status.infoBorder}', _dark: '#1D4ED8' } },
      fg: { value: { _light: '#1E3A8A', _dark: '#DBEAFE' } },
    },
    neutral: {
      DEFAULT: { value: { _light: '{colors.neutral.600}', _dark: '{colors.neutral.300}' } },
      subtle: { value: { _light: '{colors.neutral.100}', _dark: '{colors.neutral.800}' } },
      border: { value: { _light: '{colors.neutral.300}', _dark: '{colors.neutral.600}' } },
      fg: { value: { _light: '{colors.neutral.800}', _dark: '{colors.neutral.100}' } },
    },
  },
});
