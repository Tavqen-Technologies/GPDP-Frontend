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
      id: 'citizen-local-services',
      labelKey: 'navigation.localServices',
      href: ROUTES.CITIZEN.LOCAL_SERVICES,
      icon: 'localServices',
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
      isUpcoming: true,
      requiredPermissions: [],
    },
  ],
  [USER_ROLES.UP_SARPANCH]: [
    {
      id: 'up-sarpanch-dashboard',
      labelKey: 'navigation.dashboard',
      href: ROUTES.UP_SARPANCH.ROOT,
      icon: 'dashboard',
      isUpcoming: true,
      requiredPermissions: [],
    },
  ],
  [USER_ROLES.SACHIV]: [
    {
      id: 'sachiv-dashboard',
      labelKey: 'navigation.dashboard',
      href: ROUTES.SACHIV.ROOT,
      icon: 'dashboard',
      isUpcoming: true,
      requiredPermissions: [],
    },
  ],
  [USER_ROLES.SAHAYAK_SACHIV]: [
    {
      id: 'sahayak-sachiv-dashboard',
      labelKey: 'navigation.dashboard',
      href: ROUTES.SAHAYAK_SACHIV.ROOT,
      icon: 'dashboard',
      isUpcoming: true,
      requiredPermissions: [],
    },
  ],
  [USER_ROLES.PANCH]: [
    {
      id: 'panch-dashboard',
      labelKey: 'navigation.dashboard',
      href: ROUTES.PANCH.ROOT,
      icon: 'dashboard',
      isUpcoming: true,
      requiredPermissions: [],
    },
  ],
  [USER_ROLES.KOTWAR]: [
    {
      id: 'kotwar-dashboard',
      labelKey: 'navigation.dashboard',
      href: ROUTES.KOTWAR.ROOT,
      icon: 'dashboard',
      isUpcoming: true,
      requiredPermissions: [],
    },
  ],
  [USER_ROLES.MATE]: [
    {
      id: 'mate-dashboard',
      labelKey: 'navigation.dashboard',
      href: ROUTES.MATE.ROOT,
      icon: 'dashboard',
      isUpcoming: true,
      requiredPermissions: [],
    },
  ],
  [USER_ROLES.GRS]: [
    {
      id: 'grs-dashboard',
      labelKey: 'navigation.dashboard',
      href: ROUTES.GRS.ROOT,
      icon: 'dashboard',
      isUpcoming: true,
      requiredPermissions: [],
    },
  ],
  [USER_ROLES.BUSINESS_OWNER]: [
    {
      id: 'business-dashboard',
      labelKey: 'navigation.dashboard',
      href: ROUTES.BUSINESS.ROOT,
      icon: 'dashboard',
      isUpcoming: true,
      requiredPermissions: [PERMISSIONS.BUSINESS_MANAGE],
    },
  ],
  [USER_ROLES.TAVQEN_ADMIN]: [
    {
      id: 'admin-dashboard',
      labelKey: 'navigation.dashboard',
      href: ROUTES.ADMIN.ROOT,
      icon: 'dashboard',
      isUpcoming: true,
      requiredPermissions: [PERMISSIONS.SETTINGS_MANAGE],
    },
  ],
};

export function isNavItemActive(pathname: string, href: string): boolean {
  const cleanPath = pathname.split('?')[0]?.split('#')[0] ?? '/';
  if (href === ROUTES.HOME || href === ROUTES.CITIZEN.ROOT) {
    return cleanPath === ROUTES.HOME;
  }
  return cleanPath === href || cleanPath.startsWith(`${href}/`);
}
