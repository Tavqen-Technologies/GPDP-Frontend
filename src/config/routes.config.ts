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
    ROOT: '/citizen',
    COMPLAINTS: '/citizen/complaints',
    COMPLAINT_NEW: '/citizen/complaints/new',
    COMPLAINT_DETAIL: (id: string) => `/citizen/complaints/${encodeSegment(id)}`,
    NOTICES: '/citizen/notices',
    NOTICE_DETAIL: (id: string) => `/citizen/notices/${encodeSegment(id)}`,
    GRAM_SABHA: '/citizen/gram-sabha',
    GRAM_SABHA_DETAIL: (id: string) => `/citizen/gram-sabha/${encodeSegment(id)}`,
    SCHEMES: '/citizen/schemes',
    SCHEME_DETAIL: (id: string) => `/citizen/schemes/${encodeSegment(id)}`,
    PROJECTS: '/citizen/projects',
    PROJECT_DETAIL: (id: string) => `/citizen/projects/${encodeSegment(id)}`,
    LOCAL_SERVICES: '/citizen/local-services',
    MEMBERS: '/citizen/members',
    VILLAGE_PROFILE: '/citizen/village-profile',
    NOTIFICATIONS: '/citizen/notifications',
    PROFILE: '/citizen/profile',
  },
  SARPANCH: {
    ROOT: '/sarpanch',
  },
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
];
