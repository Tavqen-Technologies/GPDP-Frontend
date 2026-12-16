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
  fontSize: FontSizePreference;
  highContrast: boolean;
  reducedMotion: boolean;
  setLocale: (locale: AppLocale) => void;
  setFontSize: (fontSize: FontSizePreference) => void;
  setHighContrast: (enabled: boolean) => void;
  setReducedMotion: (enabled: boolean) => void;
  resetPreferences: () => void;
}

const DEFAULT_PREFERENCES = {
  locale: APP_CONFIG.defaultLocale,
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
 * Uses skipHydration to avoid SSR/client hydration mismatches in Next.js App Router.
 */
export const usePreferenceStore = create<PreferenceState>()(
  persist(
    (set) => ({
      ...DEFAULT_PREFERENCES,
      setLocale: (locale) => set({ locale }),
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
        fontSize: state.fontSize,
        highContrast: state.highContrast,
        reducedMotion: state.reducedMotion,
      }),
    },
  ),
);
