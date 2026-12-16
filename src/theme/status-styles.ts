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

export type ProjectStatusKey = 'PLANNED' | 'APPROVED' | 'ONGOING' | 'COMPLETED' | 'DELAYED';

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
  IN_PROGRESS: { tone: 'warning', ...STATUS_TONE_TOKENS.warning, iconName: 'RefreshCw' },
  RESOLVED: { tone: 'success', ...STATUS_TONE_TOKENS.success, iconName: 'CheckCircle2' },
  CLOSED: { tone: 'neutral', ...STATUS_TONE_TOKENS.neutral, iconName: 'Archive' },
  REOPENED: { tone: 'warning', ...STATUS_TONE_TOKENS.warning, iconName: 'AlertTriangle' },
  REJECTED: { tone: 'error', ...STATUS_TONE_TOKENS.error, iconName: 'XCircle' },
};

export const PROJECT_STATUS_STYLES: Record<ProjectStatusKey, StatusVisualConfig> = {
  PLANNED: { tone: 'neutral', ...STATUS_TONE_TOKENS.neutral, iconName: 'FileText' },
  APPROVED: { tone: 'info', ...STATUS_TONE_TOKENS.info, iconName: 'CheckCircle2' },
  ONGOING: { tone: 'info', ...STATUS_TONE_TOKENS.info, iconName: 'RefreshCw' },
  COMPLETED: { tone: 'success', ...STATUS_TONE_TOKENS.success, iconName: 'CheckCircle2' },
  DELAYED: { tone: 'warning', ...STATUS_TONE_TOKENS.warning, iconName: 'AlertTriangle' },
};

export const VERIFICATION_STATUS_STYLES: Record<VerificationStatusKey, StatusVisualConfig> = {
  VERIFIED: { tone: 'success', ...STATUS_TONE_TOKENS.success, iconName: 'ShieldCheck' },
  PENDING_VERIFICATION: { tone: 'warning', ...STATUS_TONE_TOKENS.warning, iconName: 'Clock' },
  REJECTED: { tone: 'error', ...STATUS_TONE_TOKENS.error, iconName: 'XCircle' },
  INACTIVE: { tone: 'neutral', ...STATUS_TONE_TOKENS.neutral, iconName: 'PauseCircle' },
};
