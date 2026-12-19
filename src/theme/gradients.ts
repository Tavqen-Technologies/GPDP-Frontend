/**
 * Centralized Gram Panchayat portal surfaces and shadow tokens.
 * Single source of truth consumed across all 11 GPDP portals.
 */

export const HEADER_GRADIENT_STYLE = {
  backgroundColor: '#FFFFFF',
} as const;

export const AUTH_HEADER_GRADIENT_STYLE = {
  backgroundColor: '#FFFFFF',
} as const;

export type KpiTone = 'blue' | 'green' | 'amber' | 'red' | 'purple';

export const KPI_CARD_STYLES: Record<
  KpiTone,
  {
    gradient: string;
    tileBg: string;
    iconColor: string;
    accentCornerBg: string;
    statusDotColor: string;
  }
> = {
  blue: {
    gradient: 'none',
    tileBg: '#FFF0DB',
    iconColor: '#9A5B25',
    accentCornerBg: '#FFFFFF',
    statusDotColor: '#9A5B25',
  },
  green: {
    gradient: 'none',
    tileBg: '#E7F3E8',
    iconColor: '#2E7D32',
    accentCornerBg: '#FFFFFF',
    statusDotColor: '#2E7D32',
  },
  amber: {
    gradient: 'none',
    tileBg: '#FFF7E8',
    iconColor: '#D97706',
    accentCornerBg: '#FFFFFF',
    statusDotColor: '#D97706',
  },
  red: {
    gradient: 'none',
    tileBg: '#FCEBE8',
    iconColor: '#C0392B',
    accentCornerBg: '#FFFFFF',
    statusDotColor: '#C0392B',
  },
  purple: {
    gradient: 'none',
    tileBg: '#F1EAF8',
    iconColor: '#475569',
    accentCornerBg: '#FFFFFF',
    statusDotColor: '#475569',
  },
};

export const TRANSLUCENT_SURFACES = {
  headerControl: {
    backgroundColor: '#FFFFFF',
  },
  stickyNav: {
    backgroundColor: '#FFFFFF',
  },
  dialogBackdrop: {
    backgroundColor: '#1E3A5F52',
  },
} as const;

export const JIVNARA_COLORS = {
  pageBg: '#FFFFFF',
  cardBg: '#FFFFFF',
  coolWhite: '#F8FAFC',
  border: '#E5E7EB',
  divider: '#E5E7EB',
  selectedItem: '#FFF0DB',
  selectedText: '#7C451B',
  primaryBlue: '#9A5B25',
  deepNavy: '#1E3A5F',
  primaryHover: '#7C451B',
  primaryPressed: '#613616',
  secondaryBg: '#FFF0DB',
  successGreen: '#2E7D32',
  dangerRed: '#C0392B',
  disabledBg: '#F9FAFB',
  disabledText: '#64748B',
  headingPrimary: '#202020',
  headingSecondary: '#475569',
  bodyText: '#475569',
  mutedText: '#64748B',
  whiteText: '#FFFFFF',
  focusOutline: '#1E3A5F',
} as const;

export const JIVNARA_SHADOWS = {
  searchAndButton: '0 1px 3px #1E3A5F0A',
  cardAndKpi: '0 1px 3px #1E3A5F0A',
  menuAndHover: '0 2px 6px #1E3A5F12',
  dialog: '0 12px 32px #1E3A5F1F',
  bottomNav: '0 -1px 4px #1E3A5F0A',
  circularIconFilter: 'none',
} as const;
