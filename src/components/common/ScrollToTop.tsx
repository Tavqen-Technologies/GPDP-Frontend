import { useLayoutEffect } from 'react';
import { useLocation } from 'react-router-dom';

function resetScrollContainer(element: Element | null) {
  if (!element) return;
  if (typeof (element as HTMLElement).scrollTo === 'function') {
    (element as HTMLElement).scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
  }
  element.scrollTop = 0;
  element.scrollLeft = 0;
}

export function resetAllScrollTargets() {
  if (typeof window === 'undefined') return;
  window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
  resetScrollContainer(document.documentElement);
  resetScrollContainer(document.body);
  resetScrollContainer(document.getElementById('main-content'));
  document.querySelectorAll('main').forEach((mainEl) => {
    if (mainEl.id !== 'main-content') {
      resetScrollContainer(mainEl);
    }
  });
}

/**
 * Global route-change scroll manager.
 * - Sets `history.scrollRestoration = 'manual'` so browser back/forward follows route resets cleanly.
 * - Resets window scroll & active `#main-content` container immediately (no smooth delay) on pathname changes.
 * - Ignores search-param-only changes and preserves intentional `#hash` anchor navigation.
 */
export function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useLayoutEffect(() => {
    if (typeof window !== 'undefined' && 'scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
  }, []);

  useLayoutEffect(() => {
    if (typeof window === 'undefined') return;

    if (hash) {
      const targetId = decodeURIComponent(hash.slice(1));
      const targetEl = targetId ? document.getElementById(targetId) : null;
      if (targetEl) {
        targetEl.scrollIntoView({ behavior: 'instant' as ScrollBehavior, block: 'start' });
        return;
      }
    }

    resetAllScrollTargets();
    const rafId = window.requestAnimationFrame(() => {
      resetAllScrollTargets();
    });
    const timerId = window.setTimeout(() => {
      resetAllScrollTargets();
    }, 60);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(timerId);
    };
  }, [pathname, hash]);

  return null;
}
