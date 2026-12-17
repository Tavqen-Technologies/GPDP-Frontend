import { API_CONFIG } from '@/config/api.config';
import { environment } from '@/config/environment';

let browserMocksPromise: Promise<void> | null = null;

/**
 * Starts MSW in the browser only when mock mode is enabled in non-production environments.
 * Shares a single initialization promise and awaits service worker readiness before releasing queries.
 */
export async function initBrowserMocks(): Promise<void> {
  if (typeof window === 'undefined' || !API_CONFIG.enableMocks || environment.isProduction) {
    return;
  }

  if (!browserMocksPromise) {
    browserMocksPromise = (async () => {
      const { worker } = await import('./browser');
      await worker.start({
        onUnhandledRequest: 'bypass',
        waitUntilReady: true,
      } as Parameters<typeof worker.start>[0]);

      if ('serviceWorker' in navigator && !navigator.serviceWorker.controller) {
        await Promise.race([
          navigator.serviceWorker.ready.then(
            () =>
              new Promise<void>((resolve) => {
                if (navigator.serviceWorker.controller) {
                  resolve();
                  return;
                }
                const timer = setTimeout(resolve, 400);
                navigator.serviceWorker.addEventListener(
                  'controllerchange',
                  () => {
                    clearTimeout(timer);
                    resolve();
                  },
                  { once: true },
                );
              }),
          ),
          new Promise<void>((resolve) => setTimeout(resolve, 1500)),
        ]);
      }
    })();
  }

  return browserMocksPromise;
}
