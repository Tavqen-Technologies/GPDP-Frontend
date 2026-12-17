import { API_CONFIG } from '@/config/api.config';
import { environment } from '@/config/environment';

let browserMocksPromise: Promise<void> | null = null;

/**
 * Starts MSW in the browser only when mock mode is enabled in non-production environments.
 * Shares a single initialization promise and awaits service worker readiness before releasing queries.
 */
export async function initBrowserMocks(): Promise<void> {
  const mocksAllowed =
    API_CONFIG.enableMocks &&
    (!environment.isProduction || process.env.NEXT_PUBLIC_ENABLE_MOCKS === 'true');
  if (typeof window === 'undefined' || !mocksAllowed) {
    return;
  }

  if (!browserMocksPromise) {
    browserMocksPromise = (async () => {
      const { worker } = await import('./browser');
      await worker.start({
        onUnhandledRequest: 'bypass',
        waitUntilReady: true,
        serviceWorker: {
          url: '/mockServiceWorker.js',
          options: {
            scope: '/',
          },
        },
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
