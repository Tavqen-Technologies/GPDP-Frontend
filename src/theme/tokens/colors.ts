import { defineTokens } from '@chakra-ui/react';

/**
 * Approved GPDP Google Stitch design system color palette.
 * Primary: Panchayat Forest Green (#176B4D), Secondary: Saffron Gold (#E69520),
 * Surfaces: Warm Parchment (#FFF9EF) + Crisp White cards (#FFFFFF) + Forest Ink (#17352C).
 */
export const colors = defineTokens.colors({
  primary: {
    50: { value: '#EDF7F2' },
    100: { value: '#A4F3CC' },
    200: { value: '#89D6B1' },
    300: { value: '#92D5A8' },
    400: { value: '#3FA47A' },
    500: { value: '#228760' },
    600: { value: '#176B4D' },
    700: { value: '#005138' },
    800: { value: '#00391E' },
    900: { value: '#17352C' },
    950: { value: '#0B1F19' },
  },
  secondary: {
    50: { value: '#FFEEDF' },
    100: { value: '#FFE2D5' },
    200: { value: '#FFD1A1' },
    300: { value: '#FFB690' },
    400: { value: '#F2A93E' },
    500: { value: '#E69520' },
    600: { value: '#E69520' },
    700: { value: '#D48414' },
    800: { value: '#B86B00' },
    900: { value: '#552100' },
    950: { value: '#2B1700' },
  },
  neutral: {
    0: { value: '#FFFFFF' },
    50: { value: '#FFF9EF' },
    100: { value: '#F7F1E6' },
    200: { value: '#EFE9DD' },
    300: { value: '#BEC9C1' },
    400: { value: '#8A938A' },
    500: { value: '#57615A' },
    600: { value: '#2F4C43' },
    700: { value: '#272B27' },
    800: { value: '#1D201D' },
    900: { value: '#17352C' },
    950: { value: '#111411' },
  },
  status: {
    success: { value: '#2E8B57' },
    successSubtle: { value: '#C2FFD2' },
    successBorder: { value: '#89D6B1' },
    warning: { value: '#B86B00' },
    warningSubtle: { value: '#FFEEE1' },
    warningBorder: { value: '#E69520' },
    error: { value: '#B3261E' },
    errorSubtle: { value: '#FFDAD5' },
    errorBorder: { value: '#E99790' },
    info: { value: '#1769AA' },
    infoSubtle: { value: '#D1E4FF' },
    infoBorder: { value: '#7EB5EB' },
  },
});
