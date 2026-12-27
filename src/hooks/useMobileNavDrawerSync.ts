import { useEffect, useRef, useState } from 'react';

const DESKTOP_MEDIA_QUERY = '(min-width: 62em)';

/**
 * Keeps mobile navigation drawer state strictly confined to mobile/tablet viewports (< 992px):
 * - Closes the drawer automatically whenever the active route changes.
 * - Closes the drawer and clears lock/backdrop when resizing from mobile/tablet into desktop.
 * - Restores trigger focus support via `triggerRef` and locks document body scroll while open.
 */
export function useMobileNavDrawerSync(
  pathname: string,
  isMobileNavOpen: boolean,
  setMobileNavOpen: (open: boolean) => void,
) {
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const [isDesktopViewport, setIsDesktopViewport] = useState<boolean>(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return true;
    }
    return window.matchMedia(DESKTOP_MEDIA_QUERY).matches;
  });

  useEffect(() => {
    setMobileNavOpen(false);
  }, [pathname, setMobileNavOpen]);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }

    const mediaQuery = window.matchMedia(DESKTOP_MEDIA_QUERY);
    const syncViewport = (matchesDesktop: boolean) => {
      setIsDesktopViewport(matchesDesktop);
      if (matchesDesktop) {
        setMobileNavOpen(false);
      }
    };

    syncViewport(mediaQuery.matches);

    const handleChange = (event: MediaQueryListEvent) => {
      syncViewport(event.matches);
    };

    mediaQuery.addEventListener('change', handleChange);
    return () => {
      mediaQuery.removeEventListener('change', handleChange);
    };
  }, [setMobileNavOpen]);

  const effectiveMobileNavOpen = !isDesktopViewport && isMobileNavOpen;

  useEffect(() => {
    if (typeof document === 'undefined' || !effectiveMobileNavOpen) {
      return;
    }
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [effectiveMobileNavOpen]);

  return {
    isDesktopViewport,
    effectiveMobileNavOpen,
    triggerRef,
  };
}
