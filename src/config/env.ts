import { z } from 'zod';

const publicEnvSchema = z.object({
  NEXT_PUBLIC_APP_NAME: z.string().min(1).default('Gram Panchayat Digital Platform'),
  NEXT_PUBLIC_APP_ENV: z.enum(['development', 'staging', 'production']).default('development'),
  NEXT_PUBLIC_APP_URL: z.string().url().default('http://localhost:3000'),
  NEXT_PUBLIC_API_BASE_URL: z.string().url().default('http://localhost:4000/api/v1'),
  NEXT_PUBLIC_DEFAULT_LOCALE: z.enum(['hi', 'en']).default('hi'),
  NEXT_PUBLIC_ENABLE_MOCKS: z
    .enum(['true', 'false'])
    .default('true')
    .transform((val) => val === 'true'),
});

const parsedEnv = publicEnvSchema.safeParse({
  NEXT_PUBLIC_APP_NAME: process.env.NEXT_PUBLIC_APP_NAME,
  NEXT_PUBLIC_APP_ENV: process.env.NEXT_PUBLIC_APP_ENV,
  NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
  NEXT_PUBLIC_API_BASE_URL: process.env.NEXT_PUBLIC_API_BASE_URL,
  NEXT_PUBLIC_DEFAULT_LOCALE: process.env.NEXT_PUBLIC_DEFAULT_LOCALE,
  NEXT_PUBLIC_ENABLE_MOCKS: process.env.NEXT_PUBLIC_ENABLE_MOCKS,
});

if (!parsedEnv.success) {
  throw new Error(
    `Invalid public environment variables: ${JSON.stringify(parsedEnv.error.flatten().fieldErrors)}`,
  );
}

/**
 * Validated public runtime configuration.
 * Only NEXT_PUBLIC_* variables are read here; secrets must never enter client bundles.
 */
export const env = parsedEnv.data;
