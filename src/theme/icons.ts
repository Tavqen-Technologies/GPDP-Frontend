export const ICON_SIZES = {
  sm: 16,
  md: 20,
  lg: 24,
  xl: 32,
  service: 40,
} as const;

export type IconSizeToken = keyof typeof ICON_SIZES;

export const ICON_STROKE_WIDTH = 1.75;
