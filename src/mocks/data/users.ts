/**
 * MSW Mock Identity, Credential Hash & Multi-Tenant Persistent User Store.
 * IMPORTANT: Strictly isolated to mock/development mode. Never exposes password hashes to UI clients.
 */

import { environment } from '@/config/environment';
import {
  USER_ROLES,
  type AuditLog,
  type BusinessVerificationItem,
  type MockUser,
  type Panchayat,
  type User,
} from '@/types';
import { getCanonicalRolePermissions } from '@/utils/authorization';
import { maskMobile } from '@/utils/mask-mobile';
import {
  clearPersistedIdentityDb,
  hashMockPassword,
  loadPersistedActiveSessionId,
  loadPersistedIdentityState,
  readMockSessionCookie,
  savePersistedActiveSessionId,
  savePersistedIdentityState,
  verifyMockPassword,
} from '../persistence/identity-persistence';
import { INITIAL_PANCHAYATS } from './panchayats';
import { getMockDb, MOCK_ROLE_ACCOUNTS } from './mock-db';

export interface MockAuthSessionRecord {
  sessionId: string;
  userId: string;
  panchayatId: string;
  createdAt: string;
  expiresAt: string;
  revoked: boolean;
}

export interface IdentityMockDbState {
  version: number;
  seeded: boolean;
  panchayats: Panchayat[];
  users: User[];
  /** Salted password hashes keyed by immutable user.id — never serialized to API clients */
  passwordsByUserId: Record<string, string>;
  sessions: Record<string, MockAuthSessionRecord>;
  pendingOtps: Record<
    string,
    { code: string; expiresAt: number; purpose: 'LOGIN' | 'REGISTER' | 'ACTIVATE' | 'RESET' }
  >;
  failedLoginAttempts: Record<string, { count: number; lockedUntil: number }>;
  auditLogs: AuditLog[];
  businessVerifications: BusinessVerificationItem[];
}

const IDENTITY_STORE_VERSION = 2;

function isMockSeedAllowed(): boolean {
  return environment.enableMocks || !environment.isProduction;
}

function createInitialUsers(): { users: User[]; passwords: Record<string, string> } {
  const now = '2026-04-01T09:00:00.000Z';

  if (!isMockSeedAllowed()) {
    return { users: [], passwords: {} };
  }

  const users: User[] = [
    {
      id: 'usr-demo-sarpanch-001',
      loginId: 'UMW001-SAR-001',
      userId: 'UMW001-SAR-001',
      fullName: 'Sarpanch Umarwada',
      email: 'sarpunch.umarwada@gmail.com',
      mobile: '9876542201',
      phone: '9876542201',
      maskedMobile: maskMobile('9876542201'),
      role: USER_ROLES.SARPANCH,
      villageId: 'GP-001',
      panchayatId: 'GP-001',
      panchayatCode: 'UMW001',
      panchayatName: 'Umarwada',
      district: 'Balaghat',
      state: 'Madhya Pradesh',
      villageName: 'Umarwada',
      wardNumber: 'ALL',
      wardIds: ['ALL'],
      wardScope: 'ALL',
      designation: 'Sarpanch — Gram Panchayat Umarwada',
      preferredLocale: 'hi',
      isProfileComplete: true,
      status: 'ACTIVE',
      createdBy: 'SYSTEM',
      createdByName: 'SYSTEM',
      permissions: getCanonicalRolePermissions(USER_ROLES.SARPANCH),
      isVerified: true,
      mustChangePassword: false,
      lastLoginAt: undefined,
      lastLogin: null,
      createdAt: '2026-01-10T09:30:00.000Z',
      updatedAt: now,
    },
    {
      id: 'usr-demo-admin-001',
      loginId: 'TAVQEN-ADMIN-01',
      userId: 'TAVQEN-ADMIN-01',
      fullName: 'TAVQEN Platform Admin',
      email: 'admin@gmail.com',
      mobile: '9876500001',
      phone: '9876500001',
      maskedMobile: maskMobile('9876500001'),
      role: USER_ROLES.TAVQEN_ADMIN,
      villageId: 'GP-001',
      panchayatId: 'GP-001',
      panchayatCode: 'TAVQEN',
      panchayatName: 'Platform',
      district: 'Balaghat',
      state: 'Madhya Pradesh',
      villageName: 'Platform',
      wardIds: ['ALL'],
      wardScope: 'ALL',
      designation: 'TAVQEN Super Admin',
      preferredLocale: 'en',
      isProfileComplete: true,
      status: 'ACTIVE',
      createdBy: 'SYSTEM',
      createdByName: 'SYSTEM',
      permissions: getCanonicalRolePermissions(USER_ROLES.TAVQEN_ADMIN),
      isVerified: true,
      mustChangePassword: false,
      lastLoginAt: now,
      lastLogin: now,
      createdAt: '2026-01-01T08:00:00.000Z',
      updatedAt: now,
    },
    {
      id: 'usr-demo-citizen-001',
      loginId: 'UMW001-CIT-001',
      userId: 'UMW001-CIT-001',
      fullName: 'श्याम प्रसाद',
      email: 'citizen.umarwada@gmail.com',
      mobile: '9876543210',
      phone: '9876543210',
      maskedMobile: maskMobile('9876543210'),
      role: USER_ROLES.CITIZEN,
      villageId: 'GP-001',
      panchayatId: 'GP-001',
      panchayatCode: 'UMW001',
      panchayatName: 'Umarwada',
      district: 'Balaghat',
      state: 'Madhya Pradesh',
      villageName: 'Umarwada',
      wardNumber: '04',
      wardIds: ['ward-04'],
      wardScope: 'LISTED',
      address: 'मुख्य बाजार मार्ग, वार्ड 04, उमरवाड़ा',
      preferredLocale: 'hi',
      isProfileComplete: true,
      status: 'ACTIVE',
      createdBy: null,
      createdByName: 'Self Registered',
      permissions: getCanonicalRolePermissions(USER_ROLES.CITIZEN),
      isVerified: true,
      mustChangePassword: false,
      lastLoginAt: now,
      lastLogin: now,
      createdAt: '2026-02-01T10:00:00.000Z',
      updatedAt: now,
    },
    {
      id: 'usr-demo-business-001',
      loginId: 'UMW001-BUS-001',
      userId: 'UMW001-BUS-001',
      fullName: 'संजय कृषि केंद्र',
      email: 'sanjay.agri@umarwada.demo',
      mobile: '9876543219',
      phone: '9876543219',
      maskedMobile: maskMobile('9876543219'),
      role: USER_ROLES.BUSINESS_OWNER,
      villageId: 'GP-001',
      panchayatId: 'GP-001',
      panchayatCode: 'UMW001',
      panchayatName: 'Umarwada',
      district: 'Balaghat',
      state: 'Madhya Pradesh',
      villageName: 'Umarwada',
      wardNumber: '03',
      wardIds: ['ward-03'],
      wardScope: 'LISTED',
      designation: 'Verified Local Business',
      preferredLocale: 'hi',
      isProfileComplete: true,
      status: 'ACTIVE',
      createdBy: null,
      createdByName: 'Self Registered',
      permissions: getCanonicalRolePermissions(USER_ROLES.BUSINESS_OWNER),
      isVerified: true,
      mustChangePassword: false,
      lastLoginAt: now,
      lastLogin: now,
      createdAt: '2026-02-15T11:00:00.000Z',
      updatedAt: now,
    },
    // Multi-Tenant Panchayat Sarpanch seeds (GP-002 Rampur, GP-003 Sonpur)
    {
      id: 'usr-rampur-sarp-001',
      loginId: 'RMP001-SAR-001',
      userId: 'RMP001-SAR-001',
      fullName: 'हरीश चंद्र पटेल',
      email: 'sarpanch.rampur@gmail.com',
      mobile: '9876511001',
      phone: '9876511001',
      maskedMobile: maskMobile('9876511001'),
      role: USER_ROLES.SARPANCH,
      villageId: 'GP-002',
      panchayatId: 'GP-002',
      panchayatCode: 'RMP001',
      panchayatName: 'Rampur',
      district: 'Balaghat',
      state: 'Madhya Pradesh',
      villageName: 'Rampur',
      wardNumber: '01',
      wardIds: ['ALL'],
      wardScope: 'ALL',
      designation: 'Sarpanch — Gram Panchayat Rampur',
      preferredLocale: 'hi',
      isProfileComplete: true,
      status: 'ACTIVE',
      createdBy: 'SYSTEM',
      createdByName: 'SYSTEM',
      permissions: getCanonicalRolePermissions(USER_ROLES.SARPANCH),
      isVerified: true,
      mustChangePassword: false,
      lastLogin: null,
      createdAt: '2026-01-12T10:00:00.000Z',
      updatedAt: now,
    },
    {
      id: 'usr-sonpur-sarp-001',
      loginId: 'SNP001-SAR-001',
      userId: 'SNP001-SAR-001',
      fullName: 'मीना बाई धुर्वे',
      email: 'sarpanch.sonpur@gmail.com',
      mobile: '9876522001',
      phone: '9876522001',
      maskedMobile: maskMobile('9876522001'),
      role: USER_ROLES.SARPANCH,
      villageId: 'GP-003',
      panchayatId: 'GP-003',
      panchayatCode: 'SNP001',
      panchayatName: 'Sonpur',
      district: 'Balaghat',
      state: 'Madhya Pradesh',
      villageName: 'Sonpur',
      wardNumber: '02',
      wardIds: ['ALL'],
      wardScope: 'ALL',
      designation: 'Sarpanch — Gram Panchayat Sonpur',
      preferredLocale: 'hi',
      isProfileComplete: true,
      status: 'ACTIVE',
      createdBy: 'SYSTEM',
      createdByName: 'SYSTEM',
      permissions: getCanonicalRolePermissions(USER_ROLES.SARPANCH),
      isVerified: true,
      mustChangePassword: false,
      lastLogin: null,
      createdAt: '2026-01-15T10:00:00.000Z',
      updatedAt: now,
    },
  ];

  const passwords: Record<string, string> = {
    'usr-demo-sarpanch-001': hashMockPassword('sarpunch@2026', 'usr-demo-sarpanch-001'),
    'usr-demo-admin-001': hashMockPassword('AdminDemo@123', 'usr-demo-admin-001'),
    'usr-demo-citizen-001': hashMockPassword('Citizen@123', 'usr-demo-citizen-001'),
    'usr-demo-business-001': hashMockPassword('Business@123', 'usr-demo-business-001'),
    'usr-rampur-sarp-001': hashMockPassword('Rampur@2026', 'usr-rampur-sarp-001'),
    'usr-sonpur-sarp-001': hashMockPassword('Sonpur@2026', 'usr-sonpur-sarp-001'),
  };

  return { users, passwords };
}

function createInitialIdentityState(): IdentityMockDbState {
  const { users, passwords } = createInitialUsers();
  return {
    version: IDENTITY_STORE_VERSION,
    seeded: true,
    panchayats: INITIAL_PANCHAYATS.map((p) => ({ ...p })),
    users,
    passwordsByUserId: passwords,
    sessions: {},
    pendingOtps: {},
    failedLoginAttempts: {},
    auditLogs: [
      {
        id: 'audit-init-001',
        timestamp: '2026-04-01T09:00:00.000Z',
        actorId: 'usr-demo-admin-001',
        actorName: 'TAVQEN Platform Admin',
        actorLoginId: 'TAVQEN-ADMIN-01',
        actorRole: USER_ROLES.TAVQEN_ADMIN,
        panchayatId: 'GP-001',
        targetUserId: 'usr-demo-sarpanch-001',
        targetLoginId: 'UMW001-SAR-001',
        action: 'PROVISION_SARPANCH',
        module: 'USER_MANAGEMENT',
        details: 'Seeded initial Sarpanch account UMW001-SAR-001 for Umarwada (UMW001)',
        result: 'SUCCESS',
      },
    ],
    businessVerifications: [
      {
        id: 'biz-ver-001',
        userId: 'usr-demo-business-pending-01',
        loginId: 'UMW001-BUS-002',
        businessName: 'उमेश इलेक्ट्रिकल एवं सोलर सर्विस',
        ownerName: 'उमेश कश्यप',
        category: 'ELECTRICIAN',
        wardNumber: '05',
        mobileMasked: '******4512',
        panchayatId: 'GP-001',
        villageName: 'Umarwada',
        address: 'वार्ड 05, पंचायत रोड, उमरवाड़ा',
        status: 'PENDING_VERIFICATION',
        submittedAt: '2026-04-12T11:30:00.000Z',
      },
    ],
  };
}

let identityDb: IdentityMockDbState = createInitialIdentityState();
let hydrated = false;

export async function hydrateIdentityMockDb(): Promise<IdentityMockDbState> {
  if (hydrated) return identityDb;
  const persisted = await loadPersistedIdentityState<IdentityMockDbState>();
  if (persisted && persisted.version === IDENTITY_STORE_VERSION && persisted.seeded) {
    identityDb = persisted;
    // Sync newly added canonical role permissions onto persisted accounts without discarding custom users
    let permissionsUpgraded = false;
    for (const u of identityDb.users) {
      const canonical = getCanonicalRolePermissions(u.role);
      const existing = new Set(u.permissions ?? []);
      if (canonical.some((perm) => !existing.has(perm))) {
        u.permissions = Array.from(new Set([...existing, ...canonical]));
        permissionsUpgraded = true;
      }
    }
    if (permissionsUpgraded) {
      await savePersistedIdentityState(identityDb);
    }
  } else {
    identityDb = createInitialIdentityState();
    await savePersistedIdentityState(identityDb);
  }
  hydrated = true;
  return identityDb;
}

export function persistIdentityMockDb(): void {
  void savePersistedIdentityState(identityDb);
}

export function getIdentityMockDb(): IdentityMockDbState {
  return identityDb;
}

export function resetIdentityMockDb(): IdentityMockDbState {
  identityDb = createInitialIdentityState();
  hydrated = false;
  void clearPersistedIdentityDb();
  return identityDb;
}

export function setUserPasswordHash(userId: string, plainPassword: string): void {
  identityDb.passwordsByUserId[userId] = hashMockPassword(plainPassword, userId);
  persistIdentityMockDb();
}

export function verifyUserPassword(userId: string, plainPassword: string): boolean {
  return verifyMockPassword(plainPassword, identityDb.passwordsByUserId[userId]);
}

export function findIdentityUserById(id: string): User | undefined {
  return identityDb.users.find((u) => u.id === id);
}

/**
 * Strips any internal/sensitive fields before returning user data to clients.
 */
export function sanitizeUserForClient(user: User): User {
  return {
    id: user.id,
    loginId: user.loginId,
    userId: user.userId ?? user.loginId,
    fullName: user.fullName,
    email: user.email,
    mobile: user.mobile,
    phone: user.phone ?? user.mobile,
    maskedMobile: user.maskedMobile,
    role: user.role,
    villageId: user.villageId,
    panchayatId: user.panchayatId,
    panchayatCode: user.panchayatCode ?? 'UMW001',
    panchayatName: user.panchayatName ?? user.villageName,
    district: user.district ?? 'Balaghat',
    state: user.state ?? 'Madhya Pradesh',
    villageName: user.villageName,
    wardNumber: user.wardNumber,
    wardIds: user.wardIds ? [...user.wardIds] : user.wardNumber ? [`ward-${user.wardNumber}`] : [],
    wardScope: user.wardScope ?? 'ALL',
    designation: user.designation,
    address: user.address,
    avatarUrl: user.avatarUrl,
    officialEmail: user.officialEmail ?? null,
    officeHours: user.officeHours,
    preferredLocale: user.preferredLocale,
    isProfileComplete: user.isProfileComplete,
    status: user.status,
    createdBy: user.createdBy,
    createdByName: user.createdByName,
    permissions: [...user.permissions],
    isVerified: user.isVerified,
    mustChangePassword: user.mustChangePassword,
    activationToken: user.activationToken,
    replacedByUserId: user.replacedByUserId,
    replacesUserId: user.replacesUserId,
    lastLoginAt: user.lastLoginAt,
    lastLogin: user.lastLogin ?? user.lastLoginAt ?? null,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

export function createUserSession(user: User, rememberMe = false): MockAuthSessionRecord {
  const sessionId = `sess-${user.id}-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
  const ttlMs = (rememberMe ? 24 * 7 : 8) * 60 * 60 * 1000;
  const expiresAt = new Date(Date.now() + ttlMs).toISOString();
  const record: MockAuthSessionRecord = {
    sessionId,
    userId: user.id,
    panchayatId: user.panchayatId,
    createdAt: new Date().toISOString(),
    expiresAt,
    revoked: false,
  };
  identityDb.sessions[sessionId] = record;
  void savePersistedActiveSessionId(sessionId);
  persistIdentityMockDb();
  return record;
}

export function revokeSessionById(sessionId: string | null | undefined): void {
  if (sessionId && identityDb.sessions[sessionId]) {
    identityDb.sessions[sessionId].revoked = true;
  }
  void savePersistedActiveSessionId(null);
  persistIdentityMockDb();
}

export function revokeUserSessions(userId: string): void {
  for (const session of Object.values(identityDb.sessions)) {
    if (session.userId === userId) {
      session.revoked = true;
    }
  }
  persistIdentityMockDb();
}

export async function getActivePersistedSession(): Promise<MockAuthSessionRecord | null> {
  const sid = await loadPersistedActiveSessionId();
  if (!sid) return null;
  const record = identityDb.sessions[sid];
  if (!record || record.revoked || new Date(record.expiresAt).getTime() < Date.now()) {
    return null;
  }
  return record;
}

export function resolveAuthenticatedActor(
  request: Request,
): { user: User; errorStatus?: 401 | 403; errorKey?: string; sessionId?: string } {
  const headerUserId = request.headers.get('x-mock-user-id')?.trim();
  const headerSessionId =
    request.headers.get('x-mock-session-id')?.trim() || readMockSessionCookie() || undefined;

  if (headerUserId === 'anonymous') {
    return {
      user: undefined as unknown as User,
      errorStatus: 401,
      errorKey: 'errors.api.unauthorized',
    };
  }

  let sessionUserId: string | undefined;
  if (headerSessionId) {
    const sess = identityDb.sessions[headerSessionId];
    if (sess) {
      if (sess.revoked || new Date(sess.expiresAt).getTime() < Date.now()) {
        return {
          user: undefined as unknown as User,
          errorStatus: 401,
          errorKey: 'auth.sessionExpiredDesc',
        };
      }
      sessionUserId = sess.userId;
    }
  }

  const effectiveUserId = headerUserId || sessionUserId || getMockDb().activeUserId || undefined;

  if (effectiveUserId) {
    const found = findIdentityUserById(effectiveUserId);
    if (found) {
      if (found.status !== 'ACTIVE') {
        return {
          user: found,
          errorStatus: 403,
          errorKey: 'auth.accountInactiveError',
        };
      }
      return { user: found, sessionId: headerSessionId };
    }

    // Legacy compatibility fallback for unit/E2E MOCK_ROLE_ACCOUNTS fixtures
    const legacyAccount: MockUser | undefined = Object.values(MOCK_ROLE_ACCOUNTS).find(
      (acc) => acc.id === effectiveUserId,
    );
    if (legacyAccount) {
      return {
        user: {
          id: legacyAccount.id,
          loginId: legacyAccount.loginId ?? `UMW001-${legacyAccount.role.slice(0, 3)}-001`,
          userId: legacyAccount.loginId ?? `UMW001-${legacyAccount.role.slice(0, 3)}-001`,
          fullName: legacyAccount.fullName,
          email: null,
          mobile: '9876540000',
          phone: '9876540000',
          maskedMobile: legacyAccount.maskedMobile,
          role: legacyAccount.role,
          villageId: legacyAccount.villageId || 'GP-001',
          panchayatId: 'GP-001',
          panchayatCode: 'UMW001',
          panchayatName: 'Umarwada',
          villageName: 'Umarwada',
          wardNumber: legacyAccount.wardNumber,
          wardIds: legacyAccount.wardNumber ? [`ward-${legacyAccount.wardNumber}`] : ['ALL'],
          wardScope: legacyAccount.role === USER_ROLES.PANCH ? 'LISTED' : 'ALL',
          preferredLocale: legacyAccount.preferredLocale,
          isProfileComplete: legacyAccount.isProfileComplete,
          status: 'ACTIVE',
          createdBy: null,
          permissions: getCanonicalRolePermissions(legacyAccount.role),
          isVerified: true,
          mustChangePassword: false,
          createdAt: '2026-01-01T00:00:00.000Z',
          updatedAt: '2026-01-01T00:00:00.000Z',
        },
        sessionId: headerSessionId,
      };
    }
  }

  return {
    user: undefined as unknown as User,
    errorStatus: 401,
    errorKey: 'errors.api.unauthorized',
  };
}

export function appendIdentityAudit(entry: Omit<AuditLog, 'id' | 'timestamp'>): void {
  identityDb.auditLogs.unshift({
    id: `aud-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    timestamp: new Date().toISOString(),
    ...entry,
  });
  persistIdentityMockDb();
}
