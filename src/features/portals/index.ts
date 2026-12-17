export * from './types';
export * from './role-metadata';
export { portalService } from './services/portal.service';
export { RolePortalLayout } from './components/RolePortalLayout';
export { RoleRouteGuard } from './components/RoleRouteGuard';
export {
  RoleAccessDeniedView,
  RoleAuthShell,
  RoleLoginView,
  RolePendingVerificationView,
  RoleSelectRoleView,
  RoleVerifyOtpView,
} from './components/RoleAuthViews';
export { RoleDashboardView } from './components/RoleDashboardView';
export { RoleModuleView } from './components/RoleModuleView';
export { RoleRecordDetailView } from './components/RoleRecordDetailView';
export {
  RoleNotificationsView,
  RoleProfileView,
  RoleSettingsView,
} from './components/RoleUtilityViews';
export { DemoPortalView } from './components/DemoPortalView';
