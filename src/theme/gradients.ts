/**
 * Centralized Jivnara UI Guide gradients, translucent surfaces, and filter tokens.
 * Single source of truth consumed across all 11 GPDP portals.
 */

export const HEADER_GRADIENT_STYLE = {
  backgroundImage:
    'linear-gradient(to bottom, rgba(255,255,255,0) 0px, #FFFFFF 150px), linear-gradient(105deg, #A9DDFB 0%, #ACDAFD 36%, #ACABF9 56%, #AEBAFC 78%, #AEA5FA 100%)',
  backgroundRepeat: 'no-repeat',
} as const;

export const AUTH_HEADER_GRADIENT_STYLE = {
  backgroundColor: '#FFFFFF',
  backgroundImage:
    'linear-gradient(to bottom, rgba(255,255,255,0) 0px, #FFFFFF 220px), linear-gradient(105deg, #A9DDFB 0%, #ACDAFD 36%, #ACABF9 56%, #AEBAFC 78%, #AEA5FA 100%)',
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
    gradient: 'linear-gradient(140deg, #E4F3FF 0%, #FFFFFF 72%)',
    tileBg: '#E4F3FF',
    iconColor: '#075A95',
    accentCornerBg: 'rgba(169, 221, 251, 0.28)',
    statusDotColor: '#075A95',
  },
  green: {
    gradient: 'linear-gradient(140deg, #E4F6EB 0%, #FFFFFF 72%)',
    tileBg: '#E4F6EB',
    iconColor: '#19663D',
    accentCornerBg: 'rgba(228, 246, 235, 0.55)',
    statusDotColor: '#19663D',
  },
  amber: {
    gradient: 'linear-gradient(140deg, #FFF1DE 0%, #FFFFFF 72%)',
    tileBg: '#FFF1DE',
    iconColor: '#924400',
    accentCornerBg: 'rgba(255, 241, 222, 0.65)',
    statusDotColor: '#924400',
  },
  red: {
    gradient: 'linear-gradient(140deg, #FFE8EE 0%, #FFFFFF 72%)',
    tileBg: '#FFE8EE',
    iconColor: '#AE1633',
    accentCornerBg: 'rgba(255, 232, 238, 0.65)',
    statusDotColor: '#AE1633',
  },
  purple: {
    gradient: 'linear-gradient(140deg, #F1E8FF 0%, #FFFFFF 72%)',
    tileBg: '#F1E8FF',
    iconColor: '#6838A2',
    accentCornerBg: 'rgba(241, 232, 255, 0.65)',
    statusDotColor: '#6838A2',
  },
};

export const TRANSLUCENT_SURFACES = {
  headerControl: {
    backgroundColor: '#FFFFFFB8',
    backdropFilter: 'blur(14px) saturate(125%)',
    WebkitBackdropFilter: 'blur(14px) saturate(125%)',
  },
  stickyNav: {
    backgroundColor: '#FFFFFFEB',
    backdropFilter: 'blur(18px)',
    WebkitBackdropFilter: 'blur(18px)',
  },
  dialogBackdrop: {
    backgroundColor: '#10294B52',
    backdropFilter: 'blur(4px)',
    WebkitBackdropFilter: 'blur(4px)',
  },
} as const;

export const JIVNARA_COLORS = {
  pageBg: '#FFFFFF',
  cardBg: '#FFFFFF',
  coolWhite: '#F6FAFD',
  border: '#D7E1EB',
  divider: '#E6EDF4',
  selectedItem: '#DFE8FF',
  selectedText: '#174D88',
  primaryBlue: '#075A95',
  deepNavy: '#1E1E69',
  primaryHover: '#064979',
  primaryPressed: '#07355A',
  secondaryBg: '#E4F3FF',
  successGreen: '#19663D',
  dangerRed: '#AE1633',
  disabledBg: '#EDF1F5',
  disabledText: '#596575',
  headingPrimary: '#191D20',
  headingSecondary: '#23374B',
  bodyText: '#344553',
  mutedText: '#566779',
  whiteText: '#FFFFFF',
  focusOutline: '#1263AC',
} as const;

export const JIVNARA_SHADOWS = {
  searchAndButton: '0 2px 4px #15345617',
  cardAndKpi: '0 2px 4px #1534560A, 0 6px 18px #1534560F',
  menuAndHover: '0 4px 8px #1534560F, 0 12px 28px #1534561A',
  dialog: '0 20px 64px #10294B33',
  bottomNav: '0 -4px 18px #15345612',
  circularIconFilter: 'drop-shadow(0 3px 4px #12386529)',
} as const;
