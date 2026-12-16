import { PERMISSIONS, USER_ROLES, type RoleNavigationItem, type UserRole } from '@/types';
import { ROUTES } from './routes.config';

export const ROLE_NAVIGATION_CONFIG: Record<UserRole, readonly RoleNavigationItem[]> = {
  [USER_ROLES.CITIZEN]: [
    {
      id: 'citizen-home',
      labelKey: 'navigation.home',
      href: ROUTES.CITIZEN.ROOT,
      requiredPermissions: [],
    },
    {
      id: 'citizen-complaints',
      labelKey: 'navigation.complaints',
      href: ROUTES.CITIZEN.COMPLAINTS,
      requiredPermissions: [PERMISSIONS.COMPLAINT_VIEW_OWN],
    },
    {
      id: 'citizen-notices',
      labelKey: 'navigation.notices',
      href: ROUTES.CITIZEN.NOTICES,
      requiredPermissions: [PERMISSIONS.NOTICE_READ],
    },
    {
      id: 'citizen-gram-sabha',
      labelKey: 'navigation.gramSabha',
      href: ROUTES.CITIZEN.GRAM_SABHA,
      requiredPermissions: [PERMISSIONS.MEETING_VIEW],
    },
    {
      id: 'citizen-schemes',
      labelKey: 'navigation.schemes',
      href: ROUTES.CITIZEN.SCHEMES,
      requiredPermissions: [PERMISSIONS.SCHEME_VIEW],
    },
    {
      id: 'citizen-projects',
      labelKey: 'navigation.projects',
      href: ROUTES.CITIZEN.PROJECTS,
      requiredPermissions: [PERMISSIONS.PROJECT_VIEW],
    },
    {
      id: 'citizen-local-services',
      labelKey: 'navigation.localServices',
      href: ROUTES.CITIZEN.LOCAL_SERVICES,
      requiredPermissions: [],
    },
    {
      id: 'citizen-members',
      labelKey: 'navigation.members',
      href: ROUTES.CITIZEN.MEMBERS,
      requiredPermissions: [],
    },
    {
      id: 'citizen-village-profile',
      labelKey: 'navigation.villageProfile',
      href: ROUTES.CITIZEN.VILLAGE_PROFILE,
      requiredPermissions: [],
    },
    {
      id: 'citizen-notifications',
      labelKey: 'navigation.notifications',
      href: ROUTES.CITIZEN.NOTIFICATIONS,
      requiredPermissions: [],
    },
    {
      id: 'citizen-profile',
      labelKey: 'navigation.profile',
      href: ROUTES.CITIZEN.PROFILE,
      requiredPermissions: [],
    },
  ],
  [USER_ROLES.SARPANCH]: [
    {
      id: 'sarpanch-dashboard',
      labelKey: 'navigation.dashboard',
      href: ROUTES.SARPANCH.ROOT,
      requiredPermissions: [],
    },
  ],
  [USER_ROLES.UP_SARPANCH]: [
    {
      id: 'up-sarpanch-dashboard',
      labelKey: 'navigation.dashboard',
      href: ROUTES.UP_SARPANCH.ROOT,
      requiredPermissions: [],
    },
  ],
  [USER_ROLES.SACHIV]: [
    {
      id: 'sachiv-dashboard',
      labelKey: 'navigation.dashboard',
      href: ROUTES.SACHIV.ROOT,
      requiredPermissions: [],
    },
  ],
  [USER_ROLES.SAHAYAK_SACHIV]: [
    {
      id: 'sahayak-sachiv-dashboard',
      labelKey: 'navigation.dashboard',
      href: ROUTES.SAHAYAK_SACHIV.ROOT,
      requiredPermissions: [],
    },
  ],
  [USER_ROLES.PANCH]: [
    {
      id: 'panch-dashboard',
      labelKey: 'navigation.dashboard',
      href: ROUTES.PANCH.ROOT,
      requiredPermissions: [],
    },
  ],
  [USER_ROLES.KOTWAR]: [
    {
      id: 'kotwar-dashboard',
      labelKey: 'navigation.dashboard',
      href: ROUTES.KOTWAR.ROOT,
      requiredPermissions: [],
    },
  ],
  [USER_ROLES.MATE]: [
    {
      id: 'mate-dashboard',
      labelKey: 'navigation.dashboard',
      href: ROUTES.MATE.ROOT,
      requiredPermissions: [],
    },
  ],
  [USER_ROLES.GRS]: [
    {
      id: 'grs-dashboard',
      labelKey: 'navigation.dashboard',
      href: ROUTES.GRS.ROOT,
      requiredPermissions: [],
    },
  ],
  [USER_ROLES.BUSINESS_OWNER]: [
    {
      id: 'business-dashboard',
      labelKey: 'navigation.dashboard',
      href: ROUTES.BUSINESS.ROOT,
      requiredPermissions: [PERMISSIONS.BUSINESS_MANAGE],
    },
  ],
  [USER_ROLES.TAVQEN_ADMIN]: [
    {
      id: 'admin-dashboard',
      labelKey: 'navigation.dashboard',
      href: ROUTES.ADMIN.ROOT,
      requiredPermissions: [PERMISSIONS.SETTINGS_MANAGE],
    },
  ],
};
