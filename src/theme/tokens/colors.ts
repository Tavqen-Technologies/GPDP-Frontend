import { defineTokens } from '@chakra-ui/react';

/**
 * Provisional GPDP government portal color palette (used as fallback when Stitch visual assets
 * are unavailable in docs/stitch-designs/). Extends Chakra UI default scales with explicit
 * `primary`, `secondary`, `neutral`, and `status` tokens.
 */
export const colors = defineTokens.colors({
  primary: {
    50: { value: '#EFF6FF' },
    100: { value: '#DBEAFE' },
    200: { value: '#BFDBFE' },
    300: { value: '#93C5FD' },
    400: { value: '#60A5FA' },
    500: { value: '#3B82F6' },
    600: { value: '#2563EB' },
    700: { value: '#1D4ED8' },
    800: { value: '#1E40AF' },
    900: { value: '#1E3A8A' },
    950: { value: '#172554' },
  },
  secondary: {
    50: { value: '#F0FDFA' },
    100: { value: '#CCFBF1' },
    200: { value: '#99F6E4' },
    300: { value: '#5EEAD4' },
    400: { value: '#2DD4BF' },
    500: { value: '#14B8A6' },
    600: { value: '#0D9488' },
    700: { value: '#0F766E' },
    800: { value: '#115E59' },
    900: { value: '#134E4A' },
    950: { value: '#042F2E' },
  },
  neutral: {
    0: { value: '#FFFFFF' },
    50: { value: '#F8FAFC' },
    100: { value: '#F1F5F9' },
    200: { value: '#E2E8F0' },
    300: { value: '#CBD5E1' },
    400: { value: '#94A3B8' },
    500: { value: '#64748B' },
    600: { value: '#475569' },
    700: { value: '#334155' },
    800: { value: '#1E293B' },
    900: { value: '#0F172A' },
    950: { value: '#020617' },
  },
  status: {
    success: { value: '#15803D' },
    successSubtle: { value: '#DCFCE7' },
    successBorder: { value: '#86EFAC' },
    warning: { value: '#B45309' },
    warningSubtle: { value: '#FEF3C7' },
    warningBorder: { value: '#FCD34D' },
    error: { value: '#B91C1C' },
    errorSubtle: { value: '#FEE2E2' },
    errorBorder: { value: '#FCA5A5' },
    info: { value: '#1D4ED8' },
    infoSubtle: { value: '#DBEAFE' },
    infoBorder: { value: '#93C5FD' },
  },
});
