import { z } from 'zod';

export const complaintRegistrationSchema = z
  .object({
    category: z.enum([
      'WATER',
      'ROADS',
      'DRAINAGE',
      'STREET_LIGHT',
      'SANITATION',
      'ELECTRICITY',
      'RATION',
      'CONSTRUCTION_OTHER',
    ]),
    wardNumber: z.string().trim().min(1, 'validation.required'),
    locality: z.string().trim().max(120).optional(),
    landmark: z.string().trim().max(120).optional(),
    title: z.string().trim().min(3, 'validation.minLength').max(140),
    description: z.string().trim().min(10, 'validation.minLength').max(1000),
    onBehalf: z.boolean(),
    behalfOfName: z.string().trim().max(100).optional(),
    behalfOfMobile: z.string().trim().max(15).optional(),
    isConfidential: z.boolean(),
  })
  .superRefine((data, ctx) => {
    if (data.onBehalf) {
      if (!data.behalfOfName || data.behalfOfName.trim().length < 2) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'validation.required',
          path: ['behalfOfName'],
        });
      }
      const digits = (data.behalfOfMobile ?? '').replace(/\D/g, '');
      if (!/^[6-9]\d{9}$/.test(digits)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'validation.invalidMobile',
          path: ['behalfOfMobile'],
        });
      }
    }
  });

export const complaintReplySchema = z.object({
  message: z.string().trim().min(2, 'validation.minLength').max(500),
});

export const complaintReopenSchema = z.object({
  reason: z.string().trim().min(5, 'validation.minLength').max(500),
});
