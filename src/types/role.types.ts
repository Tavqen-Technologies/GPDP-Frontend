import type { LocalizedText } from './common.types';
import type { Permission } from './permission.types';

export const USER_ROLES = {
  CITIZEN: 'CITIZEN',
  SARPANCH: 'SARPANCH',
  UP_SARPANCH: 'UP_SARPANCH',
  SACHIV: 'SACHIV',
  SAHAYAK_SACHIV: 'SAHAYAK_SACHIV',
  PANCH: 'PANCH',
  KOTWAR: 'KOTWAR',
  MATE: 'MATE',
  GRS: 'GRS',
  BUSINESS_OWNER: 'BUSINESS_OWNER',
  TAVQEN_ADMIN: 'TAVQEN_ADMIN',
} as const;

export type UserRole = (typeof USER_ROLES)[keyof typeof USER_ROLES];

export type AppModule =
  | 'complaints'
  | 'notices'
  | 'gramSabha'
  | 'schemes'
  | 'projects'
  | 'localServices'
  | 'attendance'
  | 'business'
  | 'reports'
  | 'members'
  | 'villageProfile'
  | 'notifications'
  | 'profile'
  | 'admin';

export interface RoleNavigationItem {
  id: string;
  labelKey: string;
  href: string;
  requiredPermissions: readonly Permission[];
  icon?:
    | 'home'
    | 'dashboard'
    | 'complaints'
    | 'notices'
    | 'gramSabha'
    | 'schemes'
    | 'projects'
    | 'localServices'
    | 'members'
    | 'villageProfile'
    | 'notifications'
    | 'profile'
    | 'attendance'
    | 'business'
    | 'reports'
    | 'users'
    | 'roles'
    | 'settings'
    | 'modules'
    | 'tickets'
    | 'audit'
    | 'accessReview'
    | 'transparency'
    | 'documents'
    | 'feedback'
    | 'facilities';
  primaryNav?: boolean;
  isUpcoming?: boolean;
}

export interface RoleDefinition {
  id: UserRole;
  displayName: LocalizedText;
  defaultDashboard: string;
  allowedModules: readonly AppModule[];
  navigation: readonly RoleNavigationItem[];
  permissions: readonly Permission[];
}
