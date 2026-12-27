import { API_CONFIG } from '@/config/api.config';
import { environment } from '@/config/environment';

let browserMocksPromise: Promise<void> | null = null;

/**
 * Starts MSW in the browser when mock mode is enabled.
 * Shares a single initialization promise and awaits service worker readiness before releasing queries.
 */
export async function initBrowserMocks(): Promise<void> {
  const mocksAllowed = API_CONFIG.enableMocks && environment.isMockMode;
  if (typeof window === 'undefined' || !mocksAllowed) {
    return;
  }

  if (!browserMocksPromise) {
    browserMocksPromise = (async () => {
      const { worker } = await import('./browser');
      await worker.start({
        onUnhandledRequest(request: Request, print: { warning: () => void }) {
          if (new URL(request.url).pathname.startsWith('/api/')) {
            print.warning();
          }
        },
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
                const timer = setTimeout(resolve, 2000);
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
          new Promise<void>((resolve) => setTimeout(resolve, 2500)),
        ]);
      }
    })();
  }

  return browserMocksPromise;
}
