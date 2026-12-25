import { z } from 'zod';
import { indianMobileSchema } from './common.schema';

export const loginMobileSchema = z.object({
  mobile: indianMobileSchema,
});

export const verifyOtpSchema = z.object({
  otp: z
    .string()
    .trim()
    .regex(/^\d{6}$/, 'validation.invalidOtp'),
});

export const profileCompletionSchema = z.object({
  fullName: z.string().trim().min(2, 'validation.minLength').max(100),
  wardNumber: z.string().trim().min(1, 'validation.required').max(20),
  preferredLocale: z.enum(['hi', 'en']),
  gender: z.enum(['MALE', 'FEMALE', 'OTHER']).optional(),
  dob: z.string().trim().max(20).optional(),
  guardianName: z.string().trim().max(100).optional(),
  address: z.string().trim().max(250).optional(),
  occupation: z.string().trim().max(80).optional(),
  villageName: z.string().trim().max(80).optional(),
});

export const invitationCodeSchema = z.object({
  code: z.string().trim().min(4, 'validation.minLength').max(40),
});

export const adminLoginSchema = z.object({
  adminId: z.string().trim().min(3, 'validation.minLength').max(80),
  passcode: z.string().trim().min(6, 'validation.minLength').max(80),
});
