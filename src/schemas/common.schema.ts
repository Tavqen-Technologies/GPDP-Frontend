import { z } from 'zod';

export const indianMobileSchema = z
  .string()
  .trim()
  .regex(/^[6-9]\d{9}$/, 'validation.invalidMobile');

export const paginationParamsSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
});

export const safeIdSchema = z
  .string()
  .trim()
  .min(1, 'validation.required')
  .max(64)
  .regex(/^[a-zA-Z0-9_-]+$/, 'validation.invalidIdentifier');
