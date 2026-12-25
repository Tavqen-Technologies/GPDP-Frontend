import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { APP_CONFIG } from '@/config/app.config';
import type { AppLocale } from '@/types';

/**
 * Accessibility font scale levels:
 * - sm: Small (15px root)
 * - md: Default (16px root)
 * - lg: Large (18px root)
 * - xl: Extra Large (20px root)
 */
export type FontSizePreference = 'sm' | 'md' | 'lg' | 'xl';

interface PreferenceState {
  locale: AppLocale;
  hasSelectedLanguage: boolean;
  hydrated: boolean;
  fontSize: FontSizePreference;
  highContrast: boolean;
  reducedMotion: boolean;
  setLocale: (locale: AppLocale) => void;
  setHasSelectedLanguage: (selected: boolean) => void;
  setHydrated: (hydrated: boolean) => void;
  setFontSize: (fontSize: FontSizePreference) => void;
  setHighContrast: (enabled: boolean) => void;
  setReducedMotion: (enabled: boolean) => void;
  resetPreferences: () => void;
}

const DEFAULT_HYDRATED =
  typeof process !== 'undefined' &&
  (process.env.NODE_ENV === 'test' || Boolean(process.env.VITEST));

const DEFAULT_PREFERENCES = {
  locale: APP_CONFIG.defaultLocale,
  hasSelectedLanguage: false,
  fontSize: 'md' as FontSizePreference,
  highContrast: false,
  reducedMotion: false,
};

const noopStorage: Storage = {
  getItem: () => null,
  setItem: () => {},
  removeItem: () => {},
  clear: () => {},
  key: () => null,
  length: 0,
};

/**
 * Stores only non-sensitive UI/accessibility preferences.
 * Uses skipHydration to avoid SSR/client hydration mismatches.
 */
export const usePreferenceStore = create<PreferenceState>()(
  persist(
    (set) => ({
      ...DEFAULT_PREFERENCES,
      hydrated: DEFAULT_HYDRATED,
      setLocale: (locale) => set({ locale }),
      setHasSelectedLanguage: (hasSelectedLanguage) => set({ hasSelectedLanguage }),
      setHydrated: (hydrated) => set({ hydrated }),
      setFontSize: (fontSize) => set({ fontSize }),
      setHighContrast: (highContrast) => set({ highContrast }),
      setReducedMotion: (reducedMotion) => set({ reducedMotion }),
      resetPreferences: () => set({ ...DEFAULT_PREFERENCES }),
    }),
    {
      name: 'gpdp-ui-preferences',
      skipHydration: true,
      storage: createJSONStorage(() =>
        typeof window !== 'undefined' ? window.localStorage : noopStorage,
      ),
      partialize: (state) => ({
        locale: state.locale,
        hasSelectedLanguage: state.hasSelectedLanguage,
        fontSize: state.fontSize,
        highContrast: state.highContrast,
        reducedMotion: state.reducedMotion,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHydrated(true);
      },
    },
  ),
);
