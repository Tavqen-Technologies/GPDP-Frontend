import { USER_ROLES, type UserRole } from '@/types';

function encodeSegment(id: string): string {
  return encodeURIComponent(id.trim());
}

export const ROUTES = {
  HOME: '/',
  UNAUTHORIZED: '/unauthorized',
  ACCESS_DENIED: '/access-denied',
  SESSION_EXPIRED: '/session-expired',
  AUTH: {
    LOGIN: '/login',
    ADMIN_LOGIN: '/admin-login',
    VERIFY_OTP: '/verify-otp',
    COMPLETE_PROFILE: '/complete-profile',
    INVITATION: '/invitation',
    ACCESS_PENDING: '/access-pending',
  },
  CITIZEN: {
    ROOT: '/',
    COMPLAINTS: '/complaints',
    COMPLAINT_NEW: '/complaints/new',
    COMPLAINT_DETAIL: (id: string) => `/complaints/${encodeSegment(id)}`,
    COMPLAINT_RECEIPT: (id: string) => `/complaints/${encodeSegment(id)}/receipt`,
    NOTICES: '/notices',
    NOTICE_DETAIL: (id: string) => `/notices/${encodeSegment(id)}`,
    GRAM_SABHA: '/gram-sabha',
    GRAM_SABHA_DETAIL: (id: string) => `/gram-sabha/${encodeSegment(id)}`,
    GRAM_SABHA_SUGGESTION: (id: string) => `/gram-sabha/${encodeSegment(id)}/suggestion`,
    GRAM_SABHA_DECISIONS: '/gram-sabha/decisions',
    SCHEMES: '/schemes',
    SCHEME_DETAIL: (id: string) => `/schemes/${encodeSegment(id)}`,
    PROJECTS: '/projects',
    PROJECT_DETAIL: (id: string) => `/projects/${encodeSegment(id)}`,
    LOCAL_SERVICES: '/local-services',
    LOCAL_SERVICE_DETAIL: (id: string) => `/local-services/${encodeSegment(id)}`,
    MEMBERS: '/members',
    MEMBER_DETAIL: (id: string) => `/members/${encodeSegment(id)}`,
    VILLAGE_PROFILE: '/village-profile',
    NOTIFICATIONS: '/notifications',
    PROFILE: '/profile',
    PROFILE_EDIT: '/profile/edit',
    PREFERENCES: '/preferences',
  },
  SARPANCH: {
    ROOT: '/sarpanch',
    VERIFY_OTP: '/sarpanch/verify-otp',
    PENDING_VERIFICATION: '/sarpanch/pending-verification',
    ACCESS_DENIED: '/sarpanch/access-denied',
    SELECT_ROLE: '/sarpanch/select-role',
    DASHBOARD: '/sarpanch/dashboard',
    WARDS: '/sarpanch/wards',
    WARD_DETAIL: (id: string) => `/sarpanch/wards/${encodeSegment(id)}`,
    APPROVALS: '/sarpanch/approvals',
    APPROVAL_DETAIL: (id: string) => `/sarpanch/approvals/${encodeSegment(id)}`,
    COMPLAINTS: '/sarpanch/complaints',
    COMPLAINT_DETAIL: (id: string) => `/sarpanch/complaints/${encodeSegment(id)}`,
    PROJECTS: '/sarpanch/projects',
    PROJECT_DETAIL: (id: string) => `/sarpanch/projects/${encodeSegment(id)}`,
    BUDGET: '/sarpanch/budget',
    BUDGET_RECONCILIATION: '/sarpanch/budget/reconciliation',
    GRAM_SABHA: '/sarpanch/gram-sabha',
    GRAM_SABHA_DETAIL: (id: string) => `/sarpanch/gram-sabha/${encodeSegment(id)}`,
    GRAM_SABHA_AGENDA: (id: string) => `/sarpanch/gram-sabha/${encodeSegment(id)}/agenda`,
    GRAM_SABHA_MINUTES: (id: string) => `/sarpanch/gram-sabha/${encodeSegment(id)}/minutes`,
    NOTICES: '/sarpanch/notices',
    NOTICE_DETAIL: (id: string) => `/sarpanch/notices/${encodeSegment(id)}`,
    REPORTS: '/sarpanch/reports',
    NOTIFICATIONS: '/sarpanch/notifications',
    PROFILE: '/sarpanch/profile',
    SETTINGS: '/sarpanch/settings',
  },
  SARPUCH_COMPAT: '/sarpuch',
  UP_SARPANCH: {
    ROOT: '/up-sarpanch',
  },
  SACHIV: {
    ROOT: '/sachiv',
  },
  SAHAYAK_SACHIV: {
    ROOT: '/sahayak-sachiv',
  },
  PANCH: {
    ROOT: '/panch',
  },
  KOTWAR: {
    ROOT: '/kotwar',
  },
  MATE: {
    ROOT: '/mate',
  },
  GRS: {
    ROOT: '/grs',
  },
  BUSINESS: {
    ROOT: '/business',
  },
  ADMIN: {
    ROOT: '/admin',
    ACCOUNTS: '/admin/accounts',
    ROLES: '/admin/roles',
    VILLAGE_SETTINGS: '/admin/village-settings',
    MODULES: '/admin/modules',
    NOTIFICATIONS: '/admin/notifications',
    TICKETS: '/admin/tickets',
    AUDIT_LOGS: '/admin/audit-logs',
    ACCESS_REVIEW: '/admin/access-review',
    PROFILE: '/admin/profile',
  },
} as const;

export const ROLE_ROUTE_PREFIX: Record<UserRole, string> = {
  [USER_ROLES.CITIZEN]: ROUTES.CITIZEN.ROOT,
  [USER_ROLES.SARPANCH]: ROUTES.SARPANCH.ROOT,
  [USER_ROLES.UP_SARPANCH]: ROUTES.UP_SARPANCH.ROOT,
  [USER_ROLES.SACHIV]: ROUTES.SACHIV.ROOT,
  [USER_ROLES.SAHAYAK_SACHIV]: ROUTES.SAHAYAK_SACHIV.ROOT,
  [USER_ROLES.PANCH]: ROUTES.PANCH.ROOT,
  [USER_ROLES.KOTWAR]: ROUTES.KOTWAR.ROOT,
  [USER_ROLES.MATE]: ROUTES.MATE.ROOT,
  [USER_ROLES.GRS]: ROUTES.GRS.ROOT,
  [USER_ROLES.BUSINESS_OWNER]: ROUTES.BUSINESS.ROOT,
  [USER_ROLES.TAVQEN_ADMIN]: ROUTES.ADMIN.ROOT,
};

export const PUBLIC_ROUTES: readonly string[] = [
  ROUTES.HOME,
  ROUTES.UNAUTHORIZED,
  ROUTES.ACCESS_DENIED,
  ROUTES.SESSION_EXPIRED,
  ROUTES.AUTH.LOGIN,
  ROUTES.AUTH.ADMIN_LOGIN,
  ROUTES.AUTH.VERIFY_OTP,
  ROUTES.AUTH.INVITATION,
  ROUTES.AUTH.ACCESS_PENDING,
  ROUTES.CITIZEN.NOTICES,
  ROUTES.CITIZEN.SCHEMES,
  ROUTES.CITIZEN.GRAM_SABHA,
  ROUTES.CITIZEN.GRAM_SABHA_DECISIONS,
  ROUTES.CITIZEN.MEMBERS,
  ROUTES.CITIZEN.PROJECTS,
  ROUTES.CITIZEN.LOCAL_SERVICES,
  ROUTES.CITIZEN.VILLAGE_PROFILE,
  ROUTES.SARPANCH.ROOT,
  ROUTES.SARPANCH.VERIFY_OTP,
  ROUTES.SARPANCH.PENDING_VERIFICATION,
  ROUTES.SARPANCH.ACCESS_DENIED,
  ROUTES.SARPANCH.SELECT_ROLE,
  ROUTES.SARPUCH_COMPAT,
];

const CITIZEN_PUBLIC_PATTERNS: readonly RegExp[] = [
  /^\/notices\/[^/]+$/,
  /^\/schemes\/[^/]+$/,
  /^\/gram-sabha\/[^/]+$/,
  /^\/members\/[^/]+$/,
  /^\/projects\/[^/]+$/,
  /^\/local-services\/[^/]+$/,
];

const CITIZEN_PROTECTED_PATTERNS: readonly RegExp[] = [
  /^\/complaints(?:\/.*)?$/,
  /^\/notifications(?:\/.*)?$/,
  /^\/profile(?:\/.*)?$/,
  /^\/preferences(?:\/.*)?$/,
  /^\/gram-sabha\/[^/]+\/suggestion$/,
];

export function isPublicCitizenOrAuthRoute(pathname: string): boolean {
  const normalizedPath = pathname.split('?')[0]?.split('#')[0] ?? '/';
  if (PUBLIC_ROUTES.includes(normalizedPath)) {
    return true;
  }
  return CITIZEN_PUBLIC_PATTERNS.some((pattern) => pattern.test(normalizedPath));
}

export function isCitizenProtectedRoute(pathname: string): boolean {
  const normalizedPath = pathname.split('?')[0]?.split('#')[0] ?? '/';
  return CITIZEN_PROTECTED_PATTERNS.some((pattern) => pattern.test(normalizedPath));
}
