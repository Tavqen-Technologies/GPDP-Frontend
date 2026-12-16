import { UPLOAD_CONFIG } from '@/config/upload.config';

export type FileValidationErrorCode =
  'EMPTY_FILE' | 'FILE_TOO_LARGE' | 'UNSUPPORTED_MIME_TYPE' | 'UNSUPPORTED_EXTENSION';

export interface FileValidationResult {
  valid: boolean;
  errorCode?: FileValidationErrorCode;
  messageKey?: string;
}

export interface FileLike {
  name: string;
  size: number;
  type: string;
}

function getFileExtension(fileName: string): string {
  const lastDot = fileName.lastIndexOf('.');
  if (lastDot === -1) {
    return '';
  }
  return fileName.slice(lastDot).toLowerCase();
}

export function validateFile(file: FileLike): FileValidationResult {
  if (!Number.isFinite(file.size) || file.size <= 0) {
    return {
      valid: false,
      errorCode: 'EMPTY_FILE',
      messageKey: 'validation.emptyFile',
    };
  }

  if (file.size > UPLOAD_CONFIG.maxFileSizeBytes) {
    return {
      valid: false,
      errorCode: 'FILE_TOO_LARGE',
      messageKey: 'validation.fileTooLarge',
    };
  }

  const mimeAllowed = (UPLOAD_CONFIG.allowedMimeTypes as readonly string[]).includes(file.type);
  if (!mimeAllowed) {
    return {
      valid: false,
      errorCode: 'UNSUPPORTED_MIME_TYPE',
      messageKey: 'validation.unsupportedFileType',
    };
  }

  const ext = getFileExtension(file.name);
  const extAllowed = (UPLOAD_CONFIG.allowedExtensions as readonly string[]).includes(ext);
  if (!extAllowed) {
    return {
      valid: false,
      errorCode: 'UNSUPPORTED_EXTENSION',
      messageKey: 'validation.unsupportedFileType',
    };
  }

  return { valid: true };
}
