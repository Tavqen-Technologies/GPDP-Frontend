'use client';

import { useEffect } from 'react';
import { usePreferenceStore } from '@/store';

/**
 * Rehydrates persisted UI preferences after initial mount and synchronizes
 * accessibility attributes onto <html> without causing SSR hydration mismatches.
 */
export function AccessibilitySync() {
  const fontSize = usePreferenceStore((state) => state.fontSize);
  const highContrast = usePreferenceStore((state) => state.highContrast);
  const reducedMotion = usePreferenceStore((state) => state.reducedMotion);

  useEffect(() => {
    void usePreferenceStore.persist.rehydrate();
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.fontScale = fontSize;
    root.dataset.highContrast = String(highContrast);
    root.dataset.reducedMotion = String(reducedMotion);
  }, [fontSize, highContrast, reducedMotion]);

  return null;
}
