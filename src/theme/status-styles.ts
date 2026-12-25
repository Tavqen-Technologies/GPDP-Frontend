export type SemanticStatusTone = 'success' | 'warning' | 'error' | 'info' | 'neutral';

export type ComplaintStatusKey =
  | 'SUBMITTED'
  | 'PENDING'
  | 'ASSIGNED'
  | 'IN_PROGRESS'
  | 'RESOLVED'
  | 'CLOSED'
  | 'REOPENED'
  | 'REJECTED';

export type ProjectStatusKey =
  | 'PLANNED'
  | 'APPROVED'
  | 'IN_PROGRESS'
  | 'ON_HOLD'
  | 'COMPLETED'
  | 'ARCHIVED'
  | 'ONGOING'
  | 'DELAYED';

export type VerificationStatusKey = 'VERIFIED' | 'PENDING_VERIFICATION' | 'REJECTED' | 'INACTIVE';

export interface StatusVisualConfig {
  tone: SemanticStatusTone;
  bgToken: string;
  fgToken: string;
  borderToken: string;
  iconName:
    | 'CheckCircle2'
    | 'Clock'
    | 'UserCheck'
    | 'RefreshCw'
    | 'Archive'
    | 'AlertTriangle'
    | 'XCircle'
    | 'FileText'
    | 'ShieldCheck'
    | 'PauseCircle';
}

export const STATUS_TONE_TOKENS: Record<
  SemanticStatusTone,
  Pick<StatusVisualConfig, 'bgToken' | 'fgToken' | 'borderToken'>
> = {
  success: {
    bgToken: 'status.success.subtle',
    fgToken: 'status.success.fg',
    borderToken: 'status.success.border',
  },
  warning: {
    bgToken: 'status.warning.subtle',
    fgToken: 'status.warning.fg',
    borderToken: 'status.warning.border',
  },
  error: {
    bgToken: 'status.error.subtle',
    fgToken: 'status.error.fg',
    borderToken: 'status.error.border',
  },
  info: {
    bgToken: 'status.info.subtle',
    fgToken: 'status.info.fg',
    borderToken: 'status.info.border',
  },
  neutral: {
    bgToken: 'status.neutral.subtle',
    fgToken: 'status.neutral.fg',
    borderToken: 'status.neutral.border',
  },
};

export const COMPLAINT_STATUS_STYLES: Record<ComplaintStatusKey, StatusVisualConfig> = {
  SUBMITTED: { tone: 'info', ...STATUS_TONE_TOKENS.info, iconName: 'FileText' },
  PENDING: { tone: 'warning', ...STATUS_TONE_TOKENS.warning, iconName: 'Clock' },
  ASSIGNED: { tone: 'info', ...STATUS_TONE_TOKENS.info, iconName: 'UserCheck' },
  IN_PROGRESS: { tone: 'info', ...STATUS_TONE_TOKENS.info, iconName: 'RefreshCw' },
  RESOLVED: { tone: 'success', ...STATUS_TONE_TOKENS.success, iconName: 'CheckCircle2' },
  CLOSED: { tone: 'neutral', ...STATUS_TONE_TOKENS.neutral, iconName: 'Archive' },
  REOPENED: { tone: 'warning', ...STATUS_TONE_TOKENS.warning, iconName: 'AlertTriangle' },
  REJECTED: { tone: 'error', ...STATUS_TONE_TOKENS.error, iconName: 'XCircle' },
};

export const PROJECT_STATUS_STYLES: Record<ProjectStatusKey, StatusVisualConfig> = {
  PLANNED: { tone: 'neutral', ...STATUS_TONE_TOKENS.neutral, iconName: 'FileText' },
  APPROVED: { tone: 'info', ...STATUS_TONE_TOKENS.info, iconName: 'CheckCircle2' },
  IN_PROGRESS: { tone: 'info', ...STATUS_TONE_TOKENS.info, iconName: 'RefreshCw' },
  ON_HOLD: { tone: 'warning', ...STATUS_TONE_TOKENS.warning, iconName: 'PauseCircle' },
  COMPLETED: { tone: 'success', ...STATUS_TONE_TOKENS.success, iconName: 'CheckCircle2' },
  ARCHIVED: { tone: 'neutral', ...STATUS_TONE_TOKENS.neutral, iconName: 'Archive' },
  ONGOING: { tone: 'info', ...STATUS_TONE_TOKENS.info, iconName: 'RefreshCw' },
  DELAYED: { tone: 'warning', ...STATUS_TONE_TOKENS.warning, iconName: 'AlertTriangle' },
};

export const VERIFICATION_STATUS_STYLES: Record<VerificationStatusKey, StatusVisualConfig> = {
  VERIFIED: { tone: 'success', ...STATUS_TONE_TOKENS.success, iconName: 'ShieldCheck' },
  PENDING_VERIFICATION: { tone: 'warning', ...STATUS_TONE_TOKENS.warning, iconName: 'Clock' },
  REJECTED: { tone: 'error', ...STATUS_TONE_TOKENS.error, iconName: 'XCircle' },
  INACTIVE: { tone: 'neutral', ...STATUS_TONE_TOKENS.neutral, iconName: 'PauseCircle' },
};

export type CitizenPastelTone =
  | 'orange'
  | 'blue'
  | 'purple'
  | 'pink'
  | 'amber'
  | 'indigo'
  | 'coral'
  | 'sky'
  | 'violet'
  | 'green'
  | 'red'
  | 'neutral';

export const CITIZEN_PASTEL_BADGES: Record<CitizenPastelTone, { bg: string; color: string }> = {
  orange: { bg: 'citizen.pastelOrangeBg', color: 'citizen.pastelOrangeFg' },
  blue: { bg: 'citizen.pastelBlueBg', color: 'citizen.pastelBlueFg' },
  purple: { bg: 'citizen.pastelOrangeBg', color: 'citizen.pastelOrangeFg' },
  pink: { bg: 'citizen.pastelOrangeBg', color: 'citizen.pastelOrangeFg' },
  amber: { bg: 'citizen.pastelAmberBg', color: 'citizen.pastelAmberFg' },
  indigo: { bg: 'citizen.pastelBlueBg', color: 'citizen.pastelBlueFg' },
  coral: { bg: 'citizen.pastelCoralBg', color: 'citizen.pastelCoralFg' },
  sky: { bg: 'citizen.pastelSkyBg', color: 'citizen.pastelSkyFg' },
  violet: { bg: 'citizen.pastelAmberBg', color: 'citizen.pastelAmberFg' },
  green: { bg: 'citizen.pastelGreenBg', color: 'citizen.pastelGreenFg' },
  red: { bg: 'citizen.pastelRedBg', color: 'citizen.pastelRedFg' },
  neutral: { bg: 'bg.subtle', color: 'fg.muted' },
};
