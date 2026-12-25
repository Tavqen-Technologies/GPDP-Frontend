/**
 * Centralized Indian Government-inspired gradients, translucent surfaces, and filter tokens.
 * Single source of truth consumed across all 11 GPDP portals.
 */

export const HEADER_GRADIENT_STYLE = {
  backgroundImage:
    'linear-gradient(to bottom, rgba(253,251,247,0) 0px, #FDFBF7 160px), linear-gradient(105deg, #EBF2F9 0%, #FDFBF7 54%, #FFF5EB 100%)',
  backgroundRepeat: 'no-repeat',
} as const;

export const AUTH_HEADER_GRADIENT_STYLE = {
  backgroundColor: '#FDFBF7',
  backgroundImage:
    'linear-gradient(to bottom, rgba(253,251,247,0) 0px, #FDFBF7 220px), linear-gradient(105deg, #EBF2F9 0%, #FDFBF7 54%, #FFF5EB 100%)',
  backgroundRepeat: 'no-repeat',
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
    gradient: 'linear-gradient(140deg, #EBF2F9 0%, #FFFFFF 72%)',
    tileBg: '#EBF2F9',
    iconColor: '#0F3D6E',
    accentCornerBg: 'rgba(15, 61, 110, 0.08)',
    statusDotColor: '#0F3D6E',
  },
  green: {
    gradient: 'linear-gradient(140deg, #ECF7EA 0%, #FFFFFF 72%)',
    tileBg: '#ECF7EA',
    iconColor: '#138808',
    accentCornerBg: 'rgba(19, 136, 8, 0.09)',
    statusDotColor: '#138808',
  },
  amber: {
    gradient: 'linear-gradient(140deg, #FFF5EB 0%, #FFFFFF 72%)',
    tileBg: '#FFF2E6',
    iconColor: '#E65100',
    accentCornerBg: 'rgba(230, 81, 0, 0.09)',
    statusDotColor: '#E65100',
  },
  red: {
    gradient: 'linear-gradient(140deg, #FEE2E2 0%, #FFFFFF 72%)',
    tileBg: '#FEE2E2',
    iconColor: '#B91C1C',
    accentCornerBg: 'rgba(185, 28, 28, 0.08)',
    statusDotColor: '#B91C1C',
  },
  purple: {
    gradient: 'linear-gradient(140deg, #FFF5EB 0%, #FFFFFF 72%)',
    tileBg: '#FFF2E6',
    iconColor: '#E65100',
    accentCornerBg: 'rgba(255, 122, 0, 0.1)',
    statusDotColor: '#FF7A00',
  },
};

export const TRANSLUCENT_SURFACES = {
  headerControl: {
    backgroundColor: '#FFFFFFD9',
    backdropFilter: 'blur(14px) saturate(125%)',
    WebkitBackdropFilter: 'blur(14px) saturate(125%)',
  },
  stickyNav: {
    backgroundColor: '#FFFFFFF2',
    backdropFilter: 'blur(18px)',
    WebkitBackdropFilter: 'blur(18px)',
  },
  dialogBackdrop: {
    backgroundColor: '#0F3D6E52',
    backdropFilter: 'blur(4px)',
    WebkitBackdropFilter: 'blur(4px)',
  },
} as const;

export const JIVNARA_COLORS = {
  pageBg: '#FDFBF7',
  cardBg: '#FFFFFF',
  coolWhite: '#EBF2F9',
  mistySaffron: '#FFF5EB',
  border: '#DCE5EE',
  divider: '#E7EDF3',
  selectedItem: '#FFF2E6',
  selectedText: '#E65100',
  primaryBlue: '#0F3D6E',
  deepNavy: '#0F3D6E',
  primaryHover: '#0B2E54',
  primaryPressed: '#08223F',
  kesariSaffron: '#E65100',
  brightSaffron: '#FF7A00',
  secondaryBg: '#EBF2F9',
  successGreen: '#138808',
  dangerRed: '#B91C1C',
  disabledBg: '#E7EDF3',
  disabledText: '#64748B',
  headingPrimary: '#0F3D6E',
  headingSecondary: '#0F3D6E',
  bodyText: '#111827',
  mutedText: '#64748B',
  whiteText: '#FFFFFF',
  focusOutline: '#0F3D6E',
} as const;

export const JIVNARA_SHADOWS = {
  searchAndButton: '0 2px 4px #0F3D6E14',
  cardAndKpi: '0 2px 4px #0F3D6E0A, 0 6px 18px #0F3D6E0D',
  menuAndHover: '0 4px 8px #0F3D6E12, 0 12px 28px #0F3D6E1A',
  dialog: '0 20px 64px #0F3D6E33',
  bottomNav: '0 -4px 18px #0F3D6E12',
  circularIconFilter: 'drop-shadow(0 3px 4px #0F3D6E26)',
} as const;
