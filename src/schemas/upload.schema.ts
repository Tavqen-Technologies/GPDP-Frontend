import { z } from 'zod';
import { UPLOAD_CONFIG } from '@/config/upload.config';

export const uploadFileMetadataSchema = z.object({
  name: z.string().min(1),
  size: z.number().int().positive().max(UPLOAD_CONFIG.maxFileSizeBytes, 'validation.fileTooLarge'),
  type: z
    .string()
    .refine(
      (mime) => (UPLOAD_CONFIG.allowedMimeTypes as readonly string[]).includes(mime),
      'validation.unsupportedFileType',
    ),
});
