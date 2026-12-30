import { ROLES_CONFIG } from '@/config/roles.config';
import { getIdentityMockDb } from '@/mocks/data/users';
import { getStoredRepresentativePhoto } from '@/mocks/persistence/profile-photo-store';
import { USER_ROLES, type PanchayatMember, type User, type UserRole, type Ward } from '@/types';

const PUBLIC_OFFICIAL_ROLES: readonly UserRole[] = [
  USER_ROLES.SARPANCH,
  USER_ROLES.UP_SARPANCH,
  USER_ROLES.SACHIV,
  USER_ROLES.SAHAYAK_SACHIV,
  USER_ROLES.PANCH,
  USER_ROLES.GRS,
  USER_ROLES.KOTWAR,
  USER_ROLES.MATE,
];

const SINGLE_HOLDER_ROLES: readonly UserRole[] = [
  USER_ROLES.SARPANCH,
  USER_ROLES.UP_SARPANCH,
  USER_ROLES.SACHIV,
  USER_ROLES.SAHAYAK_SACHIV,
  USER_ROLES.GRS,
  USER_ROLES.KOTWAR,
];

function computeInitials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'NA';
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return `${parts[0]![0] ?? ''}${parts[parts.length - 1]![0] ?? ''}`.toUpperCase();
}

function projectUserToPublicMember(
  user: User,
  villageId: string,
  template?: PanchayatMember,
  useTemplateId = false,
): PanchayatMember {
  const roleCfg = ROLES_CONFIG[user.role];
  const storedPhoto = getStoredRepresentativePhoto(villageId, user.role, user.id);

  return {
    id: useTemplateId && template ? template.id : `mem-${user.id}`,
    userId: user.id,
    panchayatId: user.panchayatId,
    fullName: user.fullName,
    role: user.role,
    designation: template?.designation ?? roleCfg.displayName,
    wardNumber: user.wardNumber && user.wardNumber !== 'ALL' ? user.wardNumber : template?.wardNumber,
    officeHours: user.officeHours ?? template?.officeHours ?? '10:00 AM - 05:00 PM',
    publicDeskContact: template?.publicDeskContact ?? '07632-000100',
    responsibilities: template?.responsibilities ?? [
      {
        hi: `${roleCfg.displayName.hi} — ग्राम पंचायत दायित्व`,
        en: `${roleCfg.displayName.en} — Gram Panchayat duties`,
      },
    ],
    avatarInitials: computeInitials(user.fullName),
    profileImageUrl: storedPhoto ?? user.avatarUrl ?? null,
    bio: template?.bio ?? {
      hi: `${roleCfg.displayName.hi} — ${user.panchayatName}`,
      en: `${roleCfg.displayName.en} — ${user.panchayatName}`,
    },
  };
}

function projectUnassignedMember(template: PanchayatMember, panchayatId: string): PanchayatMember {
  return {
    ...template,
    userId: undefined,
    panchayatId,
    fullName: 'Not Assigned',
    avatarInitials: 'NA',
    profileImageUrl: null,
  };
}

function resolveCanonicalPanchayatId(panchayatOrVillageId: string): string {
  const identityDb = getIdentityMockDb();
  const matched = identityDb.panchayats.find(
    (p) => p.id === panchayatOrVillageId || p.code === panchayatOrVillageId,
  );
  if (matched) return matched.id;
  return identityDb.panchayats[0]?.id ?? 'GP-001';
}

export function buildAuthoritativePublicMembers(
  panchayatId: string,
  villageId: string,
  templates: readonly PanchayatMember[],
): PanchayatMember[] {
  const canonicalPanchayatId = resolveCanonicalPanchayatId(panchayatId);
  const identityDb = getIdentityMockDb();
  const activeOfficials = identityDb.users
    .filter(
      (u) =>
        u.panchayatId === canonicalPanchayatId &&
        u.status === 'ACTIVE' &&
        PUBLIC_OFFICIAL_ROLES.includes(u.role),
    )
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));

  const result: PanchayatMember[] = [];
  const usedUserIds = new Set<string>();

  for (const template of templates) {
    const matchingUsers = activeOfficials.filter((u) => u.role === template.role);
    if (matchingUsers.length === 0) {
      result.push(projectUnassignedMember(template, canonicalPanchayatId));
      continue;
    }

    const primary = matchingUsers[0]!;
    usedUserIds.add(primary.id);
    result.push(projectUserToPublicMember(primary, villageId, template, true));

    for (const extra of matchingUsers.slice(1)) {
      usedUserIds.add(extra.id);
      result.push(projectUserToPublicMember(extra, villageId, template, false));
    }
  }

  // Include active official roles that have no template entry (e.g., MGNREGA Mate)
  for (const user of activeOfficials) {
    if (usedUserIds.has(user.id)) continue;
    if (SINGLE_HOLDER_ROLES.includes(user.role) || user.role === USER_ROLES.PANCH || user.role === USER_ROLES.MATE) {
      usedUserIds.add(user.id);
      result.push(projectUserToPublicMember(user, villageId));
    }
  }

  return result;
}

export function findAuthoritativePublicMemberById(
  idOrUserId: string,
  panchayatId: string,
  villageId: string,
  templates: readonly PanchayatMember[],
): PanchayatMember | null {
  const members = buildAuthoritativePublicMembers(panchayatId, villageId, templates);
  return (
    members.find(
      (m) =>
        m.id === idOrUserId ||
        m.userId === idOrUserId ||
        (m.userId ? `mem-${m.userId}` === idOrUserId : false),
    ) ?? null
  );
}

export function buildAuthoritativeWards(panchayatId: string, wards: readonly Ward[]): Ward[] {
  const canonicalPanchayatId = resolveCanonicalPanchayatId(panchayatId);
  const identityDb = getIdentityMockDb();
  const activePanchUsers = identityDb.users
    .filter(
      (u) =>
        u.panchayatId === canonicalPanchayatId &&
        u.role === USER_ROLES.PANCH &&
        u.status === 'ACTIVE',
    )
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));

  return wards.map((w) => {
    const assigned = activePanchUsers.find(
      (u) =>
        u.wardNumber === w.wardNumber ||
        u.wardIds?.includes(w.wardNumber) ||
        u.wardIds?.includes(`ward-${w.wardNumber}`),
    );
    return {
      ...w,
      panchName: assigned ? assigned.fullName : 'Not Assigned',
    };
  });
}
