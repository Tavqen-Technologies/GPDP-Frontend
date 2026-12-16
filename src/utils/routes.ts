import { ROUTES } from '@/config/routes.config';

/**
 * Validates that a redirect target is a safe relative internal path,
 * blocking open-redirect vectors such as `//evil.com` or `https://...` or `javascript:`.
 */
export function isSafeInternalPath(path: string | null | undefined): path is string {
  if (!path || typeof path !== 'string') {
    return false;
  }

  const trimmed = path.trim();
  if (!trimmed.startsWith('/') || trimmed.startsWith('//') || trimmed.startsWith('/\\')) {
    return false;
  }

  // Block embedded scheme tricks before first path boundary
  const lower = trimmed.toLowerCase();
  if (lower.includes('javascript:') || lower.includes('data:')) {
    return false;
  }

  return true;
}

export function sanitizeRedirectPath(
  path: string | null | undefined,
  fallback: string = ROUTES.HOME,
): string {
  return isSafeInternalPath(path) ? path.trim() : fallback;
}

/**
 * Validates external URLs strictly allowing http/https protocols only.
 */
export function isSafeExternalUrl(url: string | null | undefined): boolean {
  if (!url) {
    return false;
  }
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}
