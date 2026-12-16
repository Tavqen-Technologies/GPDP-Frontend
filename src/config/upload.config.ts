export const UPLOAD_CONFIG = {
  maxFileSizeBytes: 5 * 1024 * 1024, // 5 MB limit for rural low-bandwidth uploads
  maxFilesPerSubmission: 3,
  allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'] as const,
  allowedExtensions: ['.jpg', '.jpeg', '.png', '.webp', '.pdf'] as const,
} as const;
