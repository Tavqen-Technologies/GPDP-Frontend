import { describe, expect, it } from 'vitest';
import { ROUTES } from '@/config/routes.config';
import { UPLOAD_CONFIG } from '@/config/upload.config';
import {
  indianMobileSchema,
  paginationParamsSchema,
  safeIdSchema,
  verifyOtpSchema,
} from '@/schemas';
import { isSafeExternalUrl, isSafeInternalPath, sanitizeRedirectPath } from '@/utils/routes';
import { validateFile } from '@/utils/validate-file';

describe('Routes, schemas, and file validation', () => {
  it('builds typed dynamic citizen routes safely', () => {
    expect(ROUTES.CITIZEN.ROOT).toBe('/');
    expect(ROUTES.CITIZEN.COMPLAINTS).toBe('/complaints');
    expect(ROUTES.CITIZEN.COMPLAINT_DETAIL('cmp-101')).toBe('/complaints/cmp-101');
    expect(ROUTES.CITIZEN.NOTICE_DETAIL('a/b')).toBe('/notices/a%2Fb');
  });

  it('blocks open redirects and unsafe URLs', () => {
    expect(isSafeInternalPath('/complaints')).toBe(true);
    expect(isSafeInternalPath('//evil.example.com')).toBe(false);
    expect(isSafeInternalPath('https://evil.example.com')).toBe(false);
    expect(isSafeInternalPath('javascript:alert(1)')).toBe(false);
    expect(sanitizeRedirectPath('//evil.com', ROUTES.HOME)).toBe(ROUTES.HOME);

    expect(isSafeExternalUrl('https://india.gov.in')).toBe(true);
    expect(isSafeExternalUrl('javascript:alert(1)')).toBe(false);
  });

  it('validates Indian mobile numbers, OTP, pagination, and IDs', () => {
    expect(indianMobileSchema.safeParse('9876543210').success).toBe(true);
    expect(indianMobileSchema.safeParse('1234567890').success).toBe(false);
    expect(verifyOtpSchema.safeParse({ otp: '123456' }).success).toBe(true);
    expect(verifyOtpSchema.safeParse({ otp: '12ab56' }).success).toBe(false);
    expect(paginationParamsSchema.parse({ page: '2', limit: '20' })).toEqual({
      page: 2,
      limit: 20,
    });
    expect(safeIdSchema.safeParse('cmp_123-abc').success).toBe(true);
    expect(safeIdSchema.safeParse('../etc/passwd').success).toBe(false);
  });

  it('validates upload files against size, MIME type, and extension rules', () => {
    expect(
      validateFile({
        name: 'evidence.jpg',
        size: 1024 * 200,
        type: 'image/jpeg',
      }),
    ).toEqual({ valid: true });

    expect(
      validateFile({
        name: 'empty.pdf',
        size: 0,
        type: 'application/pdf',
      }),
    ).toMatchObject({ valid: false, errorCode: 'EMPTY_FILE' });

    expect(
      validateFile({
        name: 'huge.png',
        size: UPLOAD_CONFIG.maxFileSizeBytes + 1,
        type: 'image/png',
      }),
    ).toMatchObject({ valid: false, errorCode: 'FILE_TOO_LARGE' });

    expect(
      validateFile({
        name: 'script.exe',
        size: 1024,
        type: 'application/x-msdownload',
      }),
    ).toMatchObject({ valid: false, errorCode: 'UNSUPPORTED_MIME_TYPE' });

    expect(
      validateFile({
        name: 'disguised.html',
        size: 1024,
        type: 'image/jpeg',
      }),
    ).toMatchObject({ valid: false, errorCode: 'UNSUPPORTED_EXTENSION' });
  });
});
