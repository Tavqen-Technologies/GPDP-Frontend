import { PERMISSIONS, USER_ROLES, type RoleNavigationItem, type UserRole } from '@/types';
import { ROUTES } from './routes.config';

export const ROLE_NAVIGATION_CONFIG: Record<UserRole, readonly RoleNavigationItem[]> = {
  [USER_ROLES.CITIZEN]: [
    {
      id: 'citizen-home',
      labelKey: 'navigation.home',
      href: ROUTES.CITIZEN.ROOT,
      icon: 'home',
      primaryNav: true,
      requiredPermissions: [],
    },
    {
      id: 'citizen-services',
      labelKey: 'citizen.allServices',
      href: ROUTES.CITIZEN.SERVICES,
      icon: 'localServices',
      primaryNav: true,
      requiredPermissions: [],
    },
    {
      id: 'citizen-notices',
      labelKey: 'navigation.notices',
      href: ROUTES.CITIZEN.NOTICES,
      icon: 'notices',
      primaryNav: true,
      requiredPermissions: [PERMISSIONS.NOTICE_READ],
    },
    {
      id: 'citizen-gram-sabha',
      labelKey: 'navigation.gramSabha',
      href: ROUTES.CITIZEN.GRAM_SABHA,
      icon: 'gramSabha',
      primaryNav: true,
      requiredPermissions: [PERMISSIONS.MEETING_VIEW],
    },
    {
      id: 'citizen-schemes',
      labelKey: 'navigation.schemes',
      href: ROUTES.CITIZEN.SCHEMES,
      icon: 'schemes',
      primaryNav: true,
      requiredPermissions: [PERMISSIONS.SCHEME_VIEW],
    },
    {
      id: 'citizen-members',
      labelKey: 'navigation.members',
      href: ROUTES.CITIZEN.MEMBERS,
      icon: 'members',
      primaryNav: true,
      requiredPermissions: [],
    },
    {
      id: 'citizen-complaints',
      labelKey: 'navigation.complaints',
      href: ROUTES.CITIZEN.COMPLAINTS,
      icon: 'complaints',
      requiredPermissions: [PERMISSIONS.COMPLAINT_VIEW_OWN],
    },
    {
      id: 'citizen-projects',
      labelKey: 'navigation.projects',
      href: ROUTES.CITIZEN.PROJECTS,
      icon: 'projects',
      requiredPermissions: [PERMISSIONS.PROJECT_VIEW],
    },
    {
      id: 'citizen-transparency',
      labelKey: 'navigation.transparency',
      href: ROUTES.CITIZEN.TRANSPARENCY,
      icon: 'transparency',
      requiredPermissions: [],
    },
    {
      id: 'citizen-documents',
      labelKey: 'navigation.documents',
      href: ROUTES.CITIZEN.DOCUMENTS,
      icon: 'documents',
      requiredPermissions: [],
    },
    {
      id: 'citizen-feedback',
      labelKey: 'navigation.feedback',
      href: ROUTES.CITIZEN.FEEDBACK,
      icon: 'feedback',
      requiredPermissions: [],
    },
    {
      id: 'citizen-local-services',
      labelKey: 'navigation.localServices',
      href: ROUTES.CITIZEN.LOCAL_SERVICES,
      icon: 'localServices',
      requiredPermissions: [],
    },
    {
      id: 'citizen-facilities',
      labelKey: 'navigation.facilities',
      href: ROUTES.CITIZEN.FACILITIES,
      icon: 'facilities',
      requiredPermissions: [],
    },
    {
      id: 'citizen-village-profile',
      labelKey: 'navigation.villageProfile',
      href: ROUTES.CITIZEN.VILLAGE_PROFILE,
      icon: 'villageProfile',
      requiredPermissions: [],
    },
    {
      id: 'citizen-notifications',
      labelKey: 'navigation.notifications',
      href: ROUTES.CITIZEN.NOTIFICATIONS,
      icon: 'notifications',
      requiredPermissions: [],
    },
    {
      id: 'citizen-profile',
      labelKey: 'navigation.profile',
      href: ROUTES.CITIZEN.PROFILE,
      icon: 'profile',
      requiredPermissions: [],
    },
  ],
  [USER_ROLES.SARPANCH]: [
    {
      id: 'sarpanch-dashboard',
      labelKey: 'navigation.dashboard',
      href: ROUTES.SARPANCH.ROOT,
      icon: 'dashboard',
      requiredPermissions: [],
    },
    {
      id: 'sarpanch-complaints',
      labelKey: 'navigation.complaints',
      href: `${ROUTES.SARPANCH.ROOT}/complaints`,
      icon: 'complaints',
      isUpcoming: true,
      requiredPermissions: [PERMISSIONS.COMPLAINT_REVIEW],
    },
    {
      id: 'sarpanch-notices',
      labelKey: 'navigation.notices',
      href: `${ROUTES.SARPANCH.ROOT}/notices`,
      icon: 'notices',
      isUpcoming: true,
      requiredPermissions: [PERMISSIONS.NOTICE_PUBLISH],
    },
    {
      id: 'sarpanch-gram-sabha',
      labelKey: 'navigation.gramSabha',
      href: `${ROUTES.SARPANCH.ROOT}/gram-sabha`,
      icon: 'gramSabha',
      isUpcoming: true,
      requiredPermissions: [PERMISSIONS.MEETING_MANAGE],
    },
    {
      id: 'sarpanch-projects',
      labelKey: 'navigation.projects',
      href: `${ROUTES.SARPANCH.ROOT}/projects`,
      icon: 'projects',
      isUpcoming: true,
      requiredPermissions: [PERMISSIONS.PROJECT_REVIEW],
    },
    {
      id: 'sarpanch-schemes',
      labelKey: 'navigation.schemes',
      href: `${ROUTES.SARPANCH.ROOT}/schemes`,
      icon: 'schemes',
      isUpcoming: true,
      requiredPermissions: [PERMISSIONS.SCHEME_MANAGE],
    },
    {
      id: 'sarpanch-business',
      labelKey: 'navigation.business',
      href: `${ROUTES.SARPANCH.ROOT}/business`,
      icon: 'business',
      isUpcoming: true,
      requiredPermissions: [PERMISSIONS.BUSINESS_VERIFY],
    },
    {
      id: 'sarpanch-reports',
      labelKey: 'navigation.reports',
      href: `${ROUTES.SARPANCH.ROOT}/reports`,
      icon: 'reports',
      isUpcoming: true,
      requiredPermissions: [PERMISSIONS.REPORT_VIEW],
    },
  ],
  [USER_ROLES.UP_SARPANCH]: [
    {
      id: 'up-sarpanch-dashboard',
      labelKey: 'navigation.dashboard',
      href: ROUTES.UP_SARPANCH.ROOT,
      icon: 'dashboard',
      requiredPermissions: [],
    },
    {
      id: 'up-sarpanch-complaints',
      labelKey: 'navigation.complaints',
      href: `${ROUTES.UP_SARPANCH.ROOT}/complaints`,
      icon: 'complaints',
      isUpcoming: true,
      requiredPermissions: [PERMISSIONS.COMPLAINT_REVIEW],
    },
    {
      id: 'up-sarpanch-notices',
      labelKey: 'navigation.notices',
      href: `${ROUTES.UP_SARPANCH.ROOT}/notices`,
      icon: 'notices',
      isUpcoming: true,
      requiredPermissions: [PERMISSIONS.NOTICE_REVIEW],
    },
    {
      id: 'up-sarpanch-projects',
      labelKey: 'navigation.projects',
      href: `${ROUTES.UP_SARPANCH.ROOT}/projects`,
      icon: 'projects',
      isUpcoming: true,
      requiredPermissions: [PERMISSIONS.PROJECT_REVIEW],
    },
    {
      id: 'up-sarpanch-reports',
      labelKey: 'navigation.reports',
      href: `${ROUTES.UP_SARPANCH.ROOT}/reports`,
      icon: 'reports',
      isUpcoming: true,
      requiredPermissions: [PERMISSIONS.REPORT_VIEW],
    },
  ],
  [USER_ROLES.SACHIV]: [
    {
      id: 'sachiv-dashboard',
      labelKey: 'navigation.dashboard',
      href: ROUTES.SACHIV.ROOT,
      icon: 'dashboard',
      requiredPermissions: [],
    },
    {
      id: 'sachiv-complaints',
      labelKey: 'navigation.complaints',
      href: `${ROUTES.SACHIV.ROOT}/complaints`,
      icon: 'complaints',
      isUpcoming: true,
      requiredPermissions: [PERMISSIONS.COMPLAINT_ASSIGN],
    },
    {
      id: 'sachiv-notices',
      labelKey: 'navigation.notices',
      href: `${ROUTES.SACHIV.ROOT}/notices`,
      icon: 'notices',
      isUpcoming: true,
      requiredPermissions: [PERMISSIONS.NOTICE_CREATE],
    },
    {
      id: 'sachiv-gram-sabha',
      labelKey: 'navigation.gramSabha',
      href: `${ROUTES.SACHIV.ROOT}/gram-sabha`,
      icon: 'gramSabha',
      isUpcoming: true,
      requiredPermissions: [PERMISSIONS.MEETING_CREATE],
    },
    {
      id: 'sachiv-projects',
      labelKey: 'navigation.projects',
      href: `${ROUTES.SACHIV.ROOT}/projects`,
      icon: 'projects',
      isUpcoming: true,
      requiredPermissions: [PERMISSIONS.PROJECT_CREATE],
    },
    {
      id: 'sachiv-reports',
      labelKey: 'navigation.reports',
      href: `${ROUTES.SACHIV.ROOT}/reports`,
      icon: 'reports',
      isUpcoming: true,
      requiredPermissions: [PERMISSIONS.REPORT_EXPORT],
    },
  ],
  [USER_ROLES.SAHAYAK_SACHIV]: [
    {
      id: 'sahayak-sachiv-dashboard',
      labelKey: 'navigation.dashboard',
      href: ROUTES.SAHAYAK_SACHIV.ROOT,
      icon: 'dashboard',
      requiredPermissions: [],
    },
    {
      id: 'sahayak-sachiv-complaints',
      labelKey: 'navigation.complaints',
      href: `${ROUTES.SAHAYAK_SACHIV.ROOT}/complaints`,
      icon: 'complaints',
      isUpcoming: true,
      requiredPermissions: [PERMISSIONS.COMPLAINT_VIEW_ASSIGNED],
    },
    {
      id: 'sahayak-sachiv-notices',
      labelKey: 'navigation.notices',
      href: `${ROUTES.SAHAYAK_SACHIV.ROOT}/notices`,
      icon: 'notices',
      isUpcoming: true,
      requiredPermissions: [PERMISSIONS.NOTICE_CREATE],
    },
    {
      id: 'sahayak-sachiv-attendance',
      labelKey: 'navigation.attendance',
      href: `${ROUTES.SAHAYAK_SACHIV.ROOT}/attendance`,
      icon: 'attendance',
      isUpcoming: true,
      requiredPermissions: [PERMISSIONS.ATTENDANCE_MARK],
    },
  ],
  [USER_ROLES.PANCH]: [
    {
      id: 'panch-dashboard',
      labelKey: 'navigation.dashboard',
      href: ROUTES.PANCH.ROOT,
      icon: 'dashboard',
      requiredPermissions: [],
    },
    {
      id: 'panch-complaints',
      labelKey: 'navigation.complaints',
      href: `${ROUTES.PANCH.ROOT}/complaints`,
      icon: 'complaints',
      isUpcoming: true,
      requiredPermissions: [PERMISSIONS.COMPLAINT_VIEW_ASSIGNED],
    },
    {
      id: 'panch-gram-sabha',
      labelKey: 'navigation.gramSabha',
      href: `${ROUTES.PANCH.ROOT}/gram-sabha`,
      icon: 'gramSabha',
      isUpcoming: true,
      requiredPermissions: [PERMISSIONS.MEETING_VIEW],
    },
    {
      id: 'panch-projects',
      labelKey: 'navigation.projects',
      href: `${ROUTES.PANCH.ROOT}/projects`,
      icon: 'projects',
      isUpcoming: true,
      requiredPermissions: [PERMISSIONS.PROJECT_VIEW],
    },
  ],
  [USER_ROLES.KOTWAR]: [
    {
      id: 'kotwar-dashboard',
      labelKey: 'navigation.dashboard',
      href: ROUTES.KOTWAR.ROOT,
      icon: 'dashboard',
      requiredPermissions: [],
    },
    {
      id: 'kotwar-notices',
      labelKey: 'navigation.notices',
      href: `${ROUTES.KOTWAR.ROOT}/notices`,
      icon: 'notices',
      isUpcoming: true,
      requiredPermissions: [PERMISSIONS.NOTICE_READ],
    },
    {
      id: 'kotwar-complaints',
      labelKey: 'navigation.complaints',
      href: `${ROUTES.KOTWAR.ROOT}/complaints`,
      icon: 'complaints',
      isUpcoming: true,
      requiredPermissions: [PERMISSIONS.COMPLAINT_VIEW_ASSIGNED],
    },
    {
      id: 'kotwar-attendance',
      labelKey: 'navigation.attendance',
      href: `${ROUTES.KOTWAR.ROOT}/attendance`,
      icon: 'attendance',
      isUpcoming: true,
      requiredPermissions: [PERMISSIONS.ATTENDANCE_MARK],
    },
  ],
  [USER_ROLES.MATE]: [
    {
      id: 'mate-dashboard',
      labelKey: 'navigation.dashboard',
      href: ROUTES.MATE.ROOT,
      icon: 'dashboard',
      requiredPermissions: [],
    },
    {
      id: 'mate-attendance',
      labelKey: 'navigation.attendance',
      href: `${ROUTES.MATE.ROOT}/attendance`,
      icon: 'attendance',
      isUpcoming: true,
      requiredPermissions: [PERMISSIONS.ATTENDANCE_MARK],
    },
    {
      id: 'mate-projects',
      labelKey: 'navigation.projects',
      href: `${ROUTES.MATE.ROOT}/projects`,
      icon: 'projects',
      isUpcoming: true,
      requiredPermissions: [PERMISSIONS.PROJECT_UPDATE],
    },
  ],
  [USER_ROLES.GRS]: [
    {
      id: 'grs-dashboard',
      labelKey: 'navigation.dashboard',
      href: ROUTES.GRS.ROOT,
      icon: 'dashboard',
      requiredPermissions: [],
    },
    {
      id: 'grs-attendance',
      labelKey: 'navigation.attendance',
      href: `${ROUTES.GRS.ROOT}/attendance`,
      icon: 'attendance',
      isUpcoming: true,
      requiredPermissions: [PERMISSIONS.ATTENDANCE_VERIFY],
    },
    {
      id: 'grs-projects',
      labelKey: 'navigation.projects',
      href: `${ROUTES.GRS.ROOT}/projects`,
      icon: 'projects',
      isUpcoming: true,
      requiredPermissions: [PERMISSIONS.PROJECT_UPDATE],
    },
    {
      id: 'grs-reports',
      labelKey: 'navigation.reports',
      href: `${ROUTES.GRS.ROOT}/reports`,
      icon: 'reports',
      isUpcoming: true,
      requiredPermissions: [PERMISSIONS.REPORT_VIEW],
    },
  ],
  [USER_ROLES.BUSINESS_OWNER]: [
    {
      id: 'business-dashboard',
      labelKey: 'navigation.dashboard',
      href: ROUTES.BUSINESS.ROOT,
      icon: 'dashboard',
      requiredPermissions: [PERMISSIONS.BUSINESS_MANAGE],
    },
    {
      id: 'business-services',
      labelKey: 'navigation.business',
      href: `${ROUTES.BUSINESS.ROOT}/services`,
      icon: 'business',
      isUpcoming: true,
      requiredPermissions: [PERMISSIONS.BUSINESS_MANAGE],
    },
    {
      id: 'business-notices',
      labelKey: 'navigation.notices',
      href: `${ROUTES.BUSINESS.ROOT}/notices`,
      icon: 'notices',
      isUpcoming: true,
      requiredPermissions: [PERMISSIONS.NOTICE_READ],
    },
  ],
  [USER_ROLES.TAVQEN_ADMIN]: [
    {
      id: 'admin-dashboard',
      labelKey: 'navigation.dashboard',
      href: ROUTES.ADMIN.ROOT,
      icon: 'dashboard',
      requiredPermissions: [PERMISSIONS.SETTINGS_MANAGE],
    },
    {
      id: 'admin-accounts',
      labelKey: 'navigation.accountManagement',
      href: ROUTES.ADMIN.ACCOUNTS,
      icon: 'users',
      isUpcoming: true,
      requiredPermissions: [PERMISSIONS.USER_MANAGE],
    },
    {
      id: 'admin-roles',
      labelKey: 'navigation.rolePermissions',
      href: ROUTES.ADMIN.ROLES,
      icon: 'roles',
      isUpcoming: true,
      requiredPermissions: [PERMISSIONS.ROLE_MANAGE],
    },
    {
      id: 'admin-village-settings',
      labelKey: 'navigation.villageSettings',
      href: ROUTES.ADMIN.VILLAGE_SETTINGS,
      icon: 'villageProfile',
      isUpcoming: true,
      requiredPermissions: [PERMISSIONS.SETTINGS_MANAGE],
    },
    {
      id: 'admin-modules',
      labelKey: 'navigation.moduleSettings',
      href: ROUTES.ADMIN.MODULES,
      icon: 'modules',
      isUpcoming: true,
      requiredPermissions: [PERMISSIONS.SETTINGS_MANAGE],
    },
    {
      id: 'admin-notifications',
      labelKey: 'navigation.notifications',
      href: ROUTES.ADMIN.NOTIFICATIONS,
      icon: 'notifications',
      isUpcoming: true,
      requiredPermissions: [PERMISSIONS.NOTICE_READ],
    },
    {
      id: 'admin-tickets',
      labelKey: 'navigation.supportTickets',
      href: ROUTES.ADMIN.TICKETS,
      icon: 'tickets',
      isUpcoming: true,
      requiredPermissions: [PERMISSIONS.REPORT_VIEW],
    },
    {
      id: 'admin-audit-logs',
      labelKey: 'navigation.auditLogs',
      href: ROUTES.ADMIN.AUDIT_LOGS,
      icon: 'audit',
      isUpcoming: true,
      requiredPermissions: [PERMISSIONS.REPORT_VIEW],
    },
    {
      id: 'admin-access-review',
      labelKey: 'navigation.accessReview',
      href: ROUTES.ADMIN.ACCESS_REVIEW,
      icon: 'accessReview',
      isUpcoming: true,
      requiredPermissions: [PERMISSIONS.ROLE_MANAGE],
    },
    {
      id: 'admin-profile',
      labelKey: 'navigation.profile',
      href: ROUTES.ADMIN.PROFILE,
      icon: 'profile',
      isUpcoming: true,
      requiredPermissions: [],
    },
  ],
};

const ROLE_DASHBOARD_ROOTS = new Set<string>([
  ROUTES.SARPANCH.ROOT,
  ROUTES.UP_SARPANCH.ROOT,
  ROUTES.SACHIV.ROOT,
  ROUTES.SAHAYAK_SACHIV.ROOT,
  ROUTES.PANCH.ROOT,
  ROUTES.KOTWAR.ROOT,
  ROUTES.MATE.ROOT,
  ROUTES.GRS.ROOT,
  ROUTES.BUSINESS.ROOT,
  ROUTES.ADMIN.ROOT,
]);

export function isNavItemActive(pathname: string, href: string, exactOnly = false): boolean {
  const cleanPath = pathname.split('?')[0]?.split('#')[0] ?? '/';
  if (
    exactOnly ||
    href === ROUTES.HOME ||
    href === ROUTES.CITIZEN.ROOT ||
    ROLE_DASHBOARD_ROOTS.has(href)
  ) {
    return cleanPath === href;
  }
  return cleanPath === href || cleanPath.startsWith(`${href}/`);
}

export interface GeneratedBreadcrumb {
  labelKey: string;
  href?: string;
}

export function getBreadcrumbsForPath(
  role: UserRole | null | undefined,
  pathname: string,
): GeneratedBreadcrumb[] {
  if (!role) {
    return [{ labelKey: 'navigation.home', href: ROUTES.HOME }];
  }

  const items = ROLE_NAVIGATION_CONFIG[role] ?? [];
  const cleanPath = pathname.split('?')[0]?.split('#')[0] ?? '/';
  const rootItem = items[0];
  const matched = items.find(
    (item) => item.href !== rootItem?.href && isNavItemActive(cleanPath, item.href),
  );

  const crumbs: GeneratedBreadcrumb[] = [];
  if (rootItem) {
    crumbs.push({
      labelKey: rootItem.labelKey,
      href: cleanPath === rootItem.href ? undefined : rootItem.href,
    });
  }

  if (matched) {
    crumbs.push({ labelKey: matched.labelKey });
  }

  return crumbs;
}
