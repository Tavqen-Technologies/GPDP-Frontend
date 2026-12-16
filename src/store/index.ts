import { useShallow } from 'zustand/react/shallow';
import { useAuthStore } from './auth.store';
import { usePreferenceStore } from './preference.store';
import { useUiStore } from './ui.store';

export { useAuthStore } from './auth.store';
export { usePreferenceStore, type FontSizePreference } from './preference.store';
export { useUiStore } from './ui.store';

export const useAuthUser = () => useAuthStore((state) => state.user);
export const useActiveRole = () => useAuthStore((state) => state.activeRole);
export const useAuthStatus = () => useAuthStore((state) => state.status);

export const useAuthActions = () =>
  useAuthStore(
    useShallow((state) => ({
      mockLogin: state.mockLogin,
      setActiveRole: state.setActiveRole,
      logout: state.logout,
      clearSession: state.clearSession,
    })),
  );

export const useSidebarState = () =>
  useUiStore(
    useShallow((state) => ({
      isSidebarOpen: state.isSidebarOpen,
      setSidebarOpen: state.setSidebarOpen,
      toggleSidebar: state.toggleSidebar,
    })),
  );

export const useMobileNavState = () =>
  useUiStore(
    useShallow((state) => ({
      isMobileNavOpen: state.isMobileNavOpen,
      setMobileNavOpen: state.setMobileNavOpen,
      toggleMobileNav: state.toggleMobileNav,
    })),
  );

export const useLocalePreference = () => usePreferenceStore((state) => state.locale);
export const useFontSizePreference = () => usePreferenceStore((state) => state.fontSize);
