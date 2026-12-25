import { z } from 'zod';

const viteEnv = (import.meta as unknown as { env?: Record<string, string | boolean | undefined> }).env ?? {};
const nodeEnv = typeof process !== 'undefined' ? process.env : {};

function readPublicEnv(viteKey: string, legacyKey?: string): string | undefined {
  const rawVite = viteEnv[viteKey];
  if (typeof rawVite === 'string' && rawVite.length > 0) return rawVite;
  if (legacyKey) {
    const rawLegacy = nodeEnv[legacyKey];
    if (typeof rawLegacy === 'string' && rawLegacy.length > 0) return rawLegacy;
  }
  return undefined;
}

const publicEnvSchema = z.object({
  VITE_APP_NAME: z.string().min(1).default('Gram Panchayat Digital Platform'),
  VITE_APP_ENV: z.enum(['development', 'staging', 'production']).default('development'),
  VITE_APP_URL: z.string().min(1).default('http://localhost:5173'),
  VITE_API_BASE_URL: z.string().min(1).default('/api/v1'),
  VITE_API_MODE: z.enum(['mock', 'live']).default('mock'),
  VITE_DEFAULT_LOCALE: z.enum(['hi', 'en']).default('hi'),
  VITE_ENABLE_MOCKS: z
    .enum(['true', 'false'])
    .default('true')
    .transform((val) => val === 'true'),
});

const modeValue =
  readPublicEnv('VITE_APP_ENV', 'NEXT_PUBLIC_APP_ENV') ??
  (viteEnv.PROD === true || nodeEnv.NODE_ENV === 'production' ? 'production' : 'development');

const parsedEnv = publicEnvSchema.safeParse({
  VITE_APP_NAME: readPublicEnv('VITE_APP_NAME', 'NEXT_PUBLIC_APP_NAME'),
  VITE_APP_ENV: modeValue,
  VITE_APP_URL: readPublicEnv('VITE_APP_URL', 'NEXT_PUBLIC_APP_URL'),
  VITE_API_BASE_URL: readPublicEnv('VITE_API_BASE_URL', 'NEXT_PUBLIC_API_BASE_URL'),
  VITE_API_MODE: readPublicEnv('VITE_API_MODE', 'NEXT_PUBLIC_API_MODE'),
  VITE_DEFAULT_LOCALE: readPublicEnv('VITE_DEFAULT_LOCALE', 'NEXT_PUBLIC_DEFAULT_LOCALE'),
  VITE_ENABLE_MOCKS: readPublicEnv('VITE_ENABLE_MOCKS', 'NEXT_PUBLIC_ENABLE_MOCKS'),
});

if (!parsedEnv.success) {
  throw new Error(
    `Invalid public environment variables: ${JSON.stringify(parsedEnv.error.flatten().fieldErrors)}`,
  );
}

/**
 * Validated public runtime environment configuration.
 * Only VITE_* variables are exposed here; secrets must never enter client bundles.
 */
export const environment = {
  appName: parsedEnv.data.VITE_APP_NAME,
  appEnv: parsedEnv.data.VITE_APP_ENV,
  appUrl: parsedEnv.data.VITE_APP_URL,
  apiBaseUrl: parsedEnv.data.VITE_API_BASE_URL,
  apiMode: parsedEnv.data.VITE_API_MODE,
  defaultLocale: parsedEnv.data.VITE_DEFAULT_LOCALE,
  enableMocks:
    parsedEnv.data.VITE_API_MODE === 'mock' && parsedEnv.data.VITE_ENABLE_MOCKS,
  isMockMode:
    parsedEnv.data.VITE_API_MODE === 'mock' && parsedEnv.data.VITE_ENABLE_MOCKS,
  isLiveMode: parsedEnv.data.VITE_API_MODE === 'live',
  isDevelopment: parsedEnv.data.VITE_APP_ENV === 'development',
  isProduction: parsedEnv.data.VITE_APP_ENV === 'production',
} as const;
