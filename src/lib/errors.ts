import { environment } from '@/config/environment';

export type AppErrorCategory =
  | 'APPLICATION'
  | 'API'
  | 'NETWORK'
  | 'TIMEOUT'
  | 'VALIDATION'
  | 'PERMISSION'
  | 'SESSION_EXPIRED'
  | 'UNEXPECTED';

export interface AppErrorShape {
  category: AppErrorCategory;
  code: string;
  messageKey: string;
  statusCode?: number;
  retryable: boolean;
  fieldErrors?: Record<string, string[]>;
}

const SENSITIVE_KEY_PATTERN =
  /password|otp|pin|token|secret|authorization|cookie|aadhaar|mobile|phone/i;

export function sanitizeDiagnosticData(value: unknown): unknown {
  if (value === null || value === undefined) {
    return value;
  }

  if (typeof value !== 'object') {
    return value;
  }

  if (Array.isArray(value)) {
    return value.map((item) => sanitizeDiagnosticData(item));
  }

  const sanitized: Record<string, unknown> = {};
  for (const [key, entryValue] of Object.entries(value as Record<string, unknown>)) {
    if (SENSITIVE_KEY_PATTERN.test(key)) {
      sanitized[key] = '[REDACTED]';
    } else {
      sanitized[key] = sanitizeDiagnosticData(entryValue);
    }
  }
  return sanitized;
}

/**
 * Logs diagnostics strictly in development mode after redacting sensitive fields.
 */
export function logSafeError(
  context: string,
  error: unknown,
  metadata?: Record<string, unknown>,
): void {
  if (!environment.isDevelopment) {
    return;
  }

  const safeMessage = error instanceof Error ? error.message : 'Unknown error';
  const safeMeta = metadata ? sanitizeDiagnosticData(metadata) : undefined;

  console.error(`[GPDP:${context}]`, safeMessage, safeMeta ?? '');
}

export function isAppErrorShape(error: unknown): error is AppErrorShape {
  if (typeof error !== 'object' || error === null) {
    return false;
  }
  const candidate = error as Partial<AppErrorShape>;
  return (
    typeof candidate.category === 'string' &&
    typeof candidate.code === 'string' &&
    typeof candidate.messageKey === 'string' &&
    typeof candidate.retryable === 'boolean'
  );
}
