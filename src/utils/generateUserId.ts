import { USER_ROLES, type UserRole } from '@/types';

/**
 * Canonical short role codes used inside structured User IDs:
 * {PANCHAYAT_CODE}-{ROLE_CODE}-{3-DIGIT-SEQUENCE}
 * Panch includes the 2-digit assigned ward number:
 * {PANCHAYAT_CODE}-PAN-{WARD_2DIGIT}-{3-DIGIT-SEQUENCE}
 */
export const ROLE_LOGIN_CODE: Record<UserRole, string> = {
  [USER_ROLES.SARPANCH]: 'SAR',
  [USER_ROLES.UP_SARPANCH]: 'UPS',
  [USER_ROLES.SACHIV]: 'SAC',
  [USER_ROLES.SAHAYAK_SACHIV]: 'SSA',
  [USER_ROLES.PANCH]: 'PAN',
  [USER_ROLES.KOTWAR]: 'KOT',
  [USER_ROLES.GRS]: 'GRS',
  [USER_ROLES.MATE]: 'MAT',
  [USER_ROLES.BUSINESS_OWNER]: 'BUS',
  [USER_ROLES.TAVQEN_ADMIN]: 'ADM',
  [USER_ROLES.CITIZEN]: 'CIT',
};

/**
 * Normalizes a Panchayat / village code or name to an ASCII uppercase prefix.
 */
export function normalizePanchayatCodeForId(value: string): string {
  const cleaned = value
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, '')
    .slice(0, 12);
  return cleaned || 'UMW001';
}

export function formatWardSegment(wardNumber?: string | number | null): string | null {
  if (wardNumber === undefined || wardNumber === null) return null;
  const raw = String(wardNumber).trim();
  if (!raw) return null;
  const digitsMatch = raw.match(/\d+/);
  const digits = digitsMatch ? digitsMatch[0] : raw.replace(/[^A-Z0-9]/gi, '');
  if (!digits) return null;
  return digits.padStart(2, '0');
}

export interface GenerateLoginIdOptions {
  panchayatCode?: string;
  villageName?: string;
  role: UserRole;
  panchayatId?: string;
  wardNumber?: string;
  existingLoginIds: readonly string[];
  hasDuplicateVillageName?: boolean;
}

/**
 * Generates an immutable sequential User ID matching:
 *   {PANCHAYAT_CODE}-{ROLE_CODE}-{SERIAL_3_DIGITS}
 * Examples:
 *   UMW001-SAR-001, UMW001-UPS-001, UMW001-SAC-001, UMW001-SSA-001
 *   UMW001-PAN-01-001, UMW001-KOT-001, UMW001-GRS-001, UMW001-MAT-001
 *   UMW001-CIT-001, UMW001-BUS-001, TAVQEN-ADMIN-01
 */
export function generateUserId({
  panchayatCode,
  villageName,
  role,
  wardNumber,
  existingLoginIds,
}: GenerateLoginIdOptions): string {
  if (role === USER_ROLES.TAVQEN_ADMIN) {
    return nextSequentialId('TAVQEN', 'ADMIN', existingLoginIds, 2);
  }

  const baseCode = normalizePanchayatCodeForId(panchayatCode || villageName || 'UMW001');
  const roleCode = ROLE_LOGIN_CODE[role];

  if (role === USER_ROLES.PANCH) {
    const wardSegment = formatWardSegment(wardNumber) ?? '01';
    return nextSequentialId(baseCode, `${roleCode}-${wardSegment}`, existingLoginIds, 3);
  }

  return nextSequentialId(baseCode, roleCode, existingLoginIds, 3);
}

/**
 * Backwards-compatible alias for generateUserId.
 */
export const generateUserLoginId = generateUserId;

function nextSequentialId(
  prefix: string,
  roleSegment: string,
  existingLoginIds: readonly string[],
  padLength: number,
): string {
  const stem = `${prefix}-${roleSegment}-`;
  const existingSet = new Set(existingLoginIds.map((id) => id.trim().toUpperCase()));

  let maxSerial = 0;
  for (const id of existingSet) {
    if (id.startsWith(stem)) {
      const suffix = id.slice(stem.length);
      if (/^\d+$/.test(suffix)) {
        const parsed = Number.parseInt(suffix, 10);
        if (Number.isFinite(parsed) && parsed > maxSerial) {
          maxSerial = parsed;
        }
      }
    }
  }

  let next = maxSerial + 1;
  let candidate = `${stem}${String(next).padStart(padLength, '0')}`;
  while (existingSet.has(candidate)) {
    next += 1;
    candidate = `${stem}${String(next).padStart(padLength, '0')}`;
  }
  return candidate;
}
