import { PERMISSIONS, USER_ROLES, type AccountStatus, type Permission, type UserRole } from '@/types';
import { ROUTES } from '@/config/routes.config';
import { ROLE_PERMISSIONS } from '@/config/permissions.config';

/**
 * Exact Section 8 hierarchical staff account creation rules.
 */
export const ROLE_CREATION_RULES: {
  SARPANCH: readonly UserRole[];
  SACHIV: readonly UserRole[];
  GRS: readonly UserRole[];
} = {
  SARPANCH: [USER_ROLES.UP_SARPANCH, USER_ROLES.SACHIV],
  SACHIV: [
    USER_ROLES.SAHAYAK_SACHIV,
    USER_ROLES.PANCH,
    USER_ROLES.KOTWAR,
    USER_ROLES.GRS,
  ],
  GRS: [USER_ROLES.MATE],
};

/**
 * Configurable Hierarchical Account Creation Matrix across all 11 roles.
 */
export const ACCOUNT_CREATION_AUTHORITY: Record<UserRole, readonly UserRole[]> = {
  [USER_ROLES.TAVQEN_ADMIN]: [USER_ROLES.SARPANCH],
  [USER_ROLES.SARPANCH]: ROLE_CREATION_RULES.SARPANCH,
  [USER_ROLES.SACHIV]: ROLE_CREATION_RULES.SACHIV,
  [USER_ROLES.GRS]: ROLE_CREATION_RULES.GRS,
  [USER_ROLES.UP_SARPANCH]: [],
  [USER_ROLES.SAHAYAK_SACHIV]: [],
  [USER_ROLES.PANCH]: [],
  [USER_ROLES.KOTWAR]: [],
  [USER_ROLES.MATE]: [],
  [USER_ROLES.BUSINESS_OWNER]: [],
  [USER_ROLES.CITIZEN]: [],
};

export const ROLE_TO_CREATE_PERMISSION: Partial<Record<UserRole, Permission>> = {
  [USER_ROLES.SARPANCH]: PERMISSIONS.USERS_CREATE_SARPANCH,
  [USER_ROLES.UP_SARPANCH]: PERMISSIONS.USERS_CREATE_UP_SARPANCH,
  [USER_ROLES.SACHIV]: PERMISSIONS.USERS_CREATE_SACHIV,
  [USER_ROLES.SAHAYAK_SACHIV]: PERMISSIONS.USERS_CREATE_SAHAYAK_SACHIV,
  [USER_ROLES.PANCH]: PERMISSIONS.USERS_CREATE_PANCH,
  [USER_ROLES.KOTWAR]: PERMISSIONS.USERS_CREATE_KOTWAR,
  [USER_ROLES.GRS]: PERMISSIONS.USERS_CREATE_GRS,
  [USER_ROLES.MATE]: PERMISSIONS.USERS_CREATE_MATE,
};

/**
 * Canonical role dashboard targets (Section 16).
 */
export const ROLE_DASHBOARD_MAP: Record<UserRole, string> = {
  [USER_ROLES.CITIZEN]: ROUTES.CITIZEN.ROOT,
  [USER_ROLES.SARPANCH]: ROUTES.SARPANCH.DASHBOARD,
  [USER_ROLES.UP_SARPANCH]: ROUTES.UP_SARPANCH.DASHBOARD,
  [USER_ROLES.SACHIV]: ROUTES.SACHIV.DASHBOARD,
  [USER_ROLES.SAHAYAK_SACHIV]: ROUTES.SAHAYAK_SACHIV.DASHBOARD,
  [USER_ROLES.PANCH]: ROUTES.PANCH.DASHBOARD,
  [USER_ROLES.KOTWAR]: ROUTES.KOTWAR.DASHBOARD,
  [USER_ROLES.GRS]: ROUTES.GRS.DASHBOARD,
  [USER_ROLES.MATE]: ROUTES.MATE.DASHBOARD,
  [USER_ROLES.BUSINESS_OWNER]: ROUTES.BUSINESS.DASHBOARD,
  [USER_ROLES.TAVQEN_ADMIN]: ROUTES.ADMIN.DASHBOARD,
};

export function getCreatableRoles(creatorRole: UserRole | null | undefined): readonly UserRole[] {
  if (!creatorRole) return [];
  return ACCOUNT_CREATION_AUTHORITY[creatorRole] ?? [];
}

export function canCreateRole(
  creatorRole: UserRole | null | undefined,
  targetRole: UserRole | null | undefined,
): boolean {
  if (!creatorRole || !targetRole) return false;
  return getCreatableRoles(creatorRole).includes(targetRole);
}

/**
 * Checks if an actor can manage (view/activate/deactivate/reset/edit) a target account.
 * TAVQEN Admin manages platform configuration + Sarpanch provisioning; does NOT touch citizen/private records.
 */
export function canManageUserAccount(
  actor: { id: string; role: UserRole; panchayatId?: string },
  target: { id: string; role: UserRole; panchayatId?: string },
): boolean {
  if (!actor || !target) return false;

  if (actor.role === USER_ROLES.TAVQEN_ADMIN) {
    return (
      target.role === USER_ROLES.SARPANCH ||
      target.role === USER_ROLES.UP_SARPANCH ||
      target.role === USER_ROLES.SACHIV ||
      target.role === USER_ROLES.SAHAYAK_SACHIV ||
      target.role === USER_ROLES.PANCH ||
      target.role === USER_ROLES.KOTWAR ||
      target.role === USER_ROLES.GRS ||
      target.role === USER_ROLES.MATE ||
      target.role === USER_ROLES.TAVQEN_ADMIN
    );
  }

  // Enforce multi-tenant Panchayat boundary for all village-scoped roles
  if (actor.panchayatId && target.panchayatId && actor.panchayatId !== target.panchayatId) {
    return false;
  }

  if (actor.role === USER_ROLES.SARPANCH) {
    return canCreateRole(USER_ROLES.SARPANCH, target.role);
  }

  if (actor.role === USER_ROLES.SACHIV) {
    return (
      canCreateRole(USER_ROLES.SACHIV, target.role) ||
      target.role === USER_ROLES.BUSINESS_OWNER
    );
  }

  if (actor.role === USER_ROLES.GRS) {
    return target.role === USER_ROLES.MATE;
  }

  return false;
}

/**
 * Checks whether an actor is authorized to read-view a target account in User Management.
 * Matches directory read visibility (`GET /api/v1/users`) without granting write/mutation authority.
 */
export function canViewUserAccount(
  actor: { id: string; role: UserRole; panchayatId?: string },
  target: { id: string; role: UserRole; panchayatId?: string },
): boolean {
  if (!actor || !target) return false;
  if (actor.id === target.id) return true;

  if (actor.role === USER_ROLES.TAVQEN_ADMIN) {
    return target.role !== USER_ROLES.CITIZEN;
  }

  if (actor.panchayatId && target.panchayatId && actor.panchayatId !== target.panchayatId) {
    return false;
  }

  if (actor.role === USER_ROLES.SARPANCH) {
    return (
      target.role === USER_ROLES.UP_SARPANCH ||
      target.role === USER_ROLES.SACHIV ||
      target.role === USER_ROLES.SAHAYAK_SACHIV ||
      target.role === USER_ROLES.PANCH ||
      target.role === USER_ROLES.KOTWAR ||
      target.role === USER_ROLES.GRS ||
      target.role === USER_ROLES.MATE
    );
  }

  return canManageUserAccount(actor, target);
}

export function canViewUserDirectory(
  actorRole: UserRole | null | undefined,
): boolean {
  if (!actorRole) return false;
  return (
    actorRole === USER_ROLES.TAVQEN_ADMIN ||
    actorRole === USER_ROLES.SARPANCH ||
    actorRole === USER_ROLES.SACHIV ||
    actorRole === USER_ROLES.GRS
  );
}

/**
 * Multi-tenant Panchayat data access boundary check.
 */
export function canAccessPanchayatData(
  actor: { role: UserRole; panchayatId?: string } | null | undefined,
  resourcePanchayatId: string,
  isPrivateVillageRecord = true,
): boolean {
  if (!actor) return false;
  if (actor.role === USER_ROLES.TAVQEN_ADMIN) {
    // Platform admin cannot freely inspect private GP complaints/records across tenants (Section 14)
    return !isPrivateVillageRecord;
  }
  return Boolean(actor.panchayatId) && actor.panchayatId === resourcePanchayatId;
}

export function isAccountStatusActive(status: AccountStatus | undefined): boolean {
  return !status || status === 'ACTIVE';
}

export function getDashboardRoute(role: UserRole | null | undefined): string {
  if (!role) return ROUTES.AUTH.LOGIN;
  return ROLE_DASHBOARD_MAP[role] ?? ROUTES.CITIZEN.ROOT;
}

export function checkRoleAccess(
  role: UserRole | null | undefined,
  requiredRoles: readonly UserRole[],
): boolean {
  if (!role) return false;
  return requiredRoles.includes(role);
}

export function normalizeWardIdentifier(wardValue: string | undefined | null): string {
  if (!wardValue) return '';
  const raw = wardValue.trim().toLowerCase();
  const digits = raw.match(/\d+/)?.[0];
  return digits ? `ward-${digits.padStart(2, '0')}` : raw;
}

export function canAccessWardData(
  actor: { role: UserRole; wardNumber?: string; wardIds?: readonly string[]; wardScope?: 'ALL' | 'LISTED' } | null | undefined,
  targetWard?: string | null,
): boolean {
  if (!actor) return false;
  if (actor.role !== USER_ROLES.PANCH || actor.wardScope === 'ALL') {
    return true;
  }
  if (!targetWard) return true;
  const normalizedTarget = normalizeWardIdentifier(targetWard);
  const allowed = new Set<string>();
  if (actor.wardNumber) allowed.add(normalizeWardIdentifier(actor.wardNumber));
  for (const w of actor.wardIds ?? []) {
    allowed.add(normalizeWardIdentifier(w));
  }
  if (allowed.size === 0) return true;
  return allowed.has(normalizedTarget);
}

export function getCanonicalRolePermissions(role: UserRole): readonly Permission[] {
  return ROLE_PERMISSIONS[role] ?? [];
}
