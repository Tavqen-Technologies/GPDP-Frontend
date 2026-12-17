export const ICON_SIZES = {
  sm: 16,
  md: 20,
  lg: 24,
  kpi: 24,
  xl: 32,
  service: 26, // 26px inside 56px circular gradient tile
  serviceCircle: 56,
  kpiTile: 48,
} as const;

export type IconSizeToken = keyof typeof ICON_SIZES;

export const ICON_STROKE_WIDTH = 1.85;
