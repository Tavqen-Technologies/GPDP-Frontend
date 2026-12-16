import { API_CONFIG } from '@/config/api.config';
import { environment } from '@/config/environment';

let browserMocksInitialized = false;

/**
 * Starts MSW in the browser only when mock mode is enabled in non-production environments.
 */
export async function initBrowserMocks(): Promise<void> {
  if (
    typeof window === 'undefined' ||
    browserMocksInitialized ||
    !API_CONFIG.enableMocks ||
    environment.isProduction
  ) {
    return;
  }

  const { worker } = await import('./browser');
  await worker.start({ onUnhandledRequest: 'bypass' } as Parameters<typeof worker.start>[0]);
  browserMocksInitialized = true;
}
