import { Box, HStack, Stack, Text } from '@chakra-ui/react';
import { type ChangeEvent, useEffect, useId, useRef, useState } from 'react';
import { LuCamera, LuCheck, LuTrash2, LuX } from 'react-icons/lu';
import { ProgressBar } from '@/components/data-display/progress-bar';
import { AppButton } from '@/components/ui/button';
import {
  PROFILE_PHOTO_ALLOWED_MIME_TYPES,
  PROFILE_PHOTO_MAX_BYTES,
  validateProfilePhotoClient,
} from '@/mocks/persistence/profile-photo-store';
import { ICON_STROKE_WIDTH } from '@/theme';
import type { AppLocale } from '@/types';
import { formatFileSize } from '@/utils/format-file-size';
import { RepresentativeAvatar } from './RepresentativeAvatar';

export interface ProfilePhotoUploaderProps {
  locale: AppLocale;
  name: string;
  currentPhotoUrl?: string | null;
  isUploading?: boolean;
  isRemoving?: boolean;
  onUpload: (file: File) => Promise<void> | void;
  onRemove?: () => Promise<void> | void;
}

/**
 * Reusable profile photo upload, preview, replace, and remove widget for
 * Panchayat representatives (Sarpanch, Sachiv, Sahayak Sachiv).
 * Supports JPEG, PNG, and WebP up to 2 MB with client-side preview before save.
 */
export function ProfilePhotoUploader({
  locale,
  name,
  currentPhotoUrl,
  isUploading = false,
  isRemoving = false,
  onUpload,
  onRemove,
}: ProfilePhotoUploaderProps) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState<number>(0);

  useEffect(() => {
    if (!isUploading) {
      return;
    }
    const timer = window.setInterval(() => {
      setUploadProgress((prev) => (prev >= 90 ? 90 : prev + 18));
    }, 80);
    return () => window.clearInterval(timer);
  }, [isUploading]);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const clearPending = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setPendingFile(null);
    setPreviewUrl(null);
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setErrorMessage(null);
    const check = validateProfilePhotoClient(file);
    if (!check.valid) {
      clearPending();
      if (check.error === 'FILE_TOO_LARGE') {
        setErrorMessage(
          locale === 'hi'
            ? `फ़ाइल का आकार ${formatFileSize(PROFILE_PHOTO_MAX_BYTES)} से अधिक नहीं होना चाहिए।`
            : `Image size must not exceed ${formatFileSize(PROFILE_PHOTO_MAX_BYTES)}.`,
        );
      } else {
        setErrorMessage(
          locale === 'hi'
            ? 'केवल JPEG, PNG या WebP फ़ॉर्मेट की छवियां अनुमत हैं।'
            : 'Only JPEG, PNG, or WebP images are supported.',
        );
      }
      return;
    }

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setPendingFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleConfirmUpload = async () => {
    if (!pendingFile) return;
    setErrorMessage(null);
    setUploadProgress(25);
    try {
      await onUpload(pendingFile);
      setUploadProgress(100);
      clearPending();
    } catch {
      setUploadProgress(0);
      setErrorMessage(
        locale === 'hi'
          ? 'प्रोफ़ाइल फ़ोटो अपलोड नहीं हो सकी। कृपया पुनः प्रयास करें।'
          : 'Could not upload profile photo. Please try again.',
      );
    }
  };

  const handleRemove = async () => {
    if (!onRemove) return;
    setErrorMessage(null);
    try {
      await onRemove();
      clearPending();
    } catch {
      setErrorMessage(
        locale === 'hi'
          ? 'प्रोफ़ाइल फ़ोटो हटाई नहीं जा सकी। कृपया पुनः प्रयास करें।'
          : 'Could not remove profile photo. Please try again.',
      );
    }
  };

  const displayedSrc = previewUrl ?? currentPhotoUrl ?? null;
  const hasSavedPhoto = Boolean(currentPhotoUrl);
  const busy = isUploading || isRemoving;

  return (
    <Box
      p="3.5"
      borderRadius="12px"
      bg="#FAF9F3"
      borderWidth="1px"
      borderColor="#E2E8F0"
    >
      <input
        ref={inputRef}
        id={inputId}
        type="file"
        accept={PROFILE_PHOTO_ALLOWED_MIME_TYPES.join(',')}
        style={{ display: 'none' }}
        onChange={handleFileChange}
        disabled={busy}
      />

      <HStack gap="4" alignItems="center" flexWrap="wrap">
        <RepresentativeAvatar
          src={displayedSrc}
          name={name}
          size="76px"
          borderColor={previewUrl ? '#E87919' : '#CBD5E1'}
          fontSize="1.375rem"
        />

        <Stack gap="1.5" flex="1" minW="190px">
          <Text fontSize="0.875rem" fontWeight="700" color="#12365B">
            {locale === 'hi' ? 'प्रोफ़ाइल फ़ोटो' : 'Profile Photo'}
          </Text>
          <Text fontSize="0.75rem" color="#667085" lineHeight="1.45">
            {locale === 'hi'
              ? 'JPEG, PNG या WebP (अधिकतम 2 MB)। यह फ़ोटो आपके डैशबोर्ड और पंचायत निर्देशिका में प्रदर्शित होगी।'
              : 'JPEG, PNG, or WebP (max 2 MB). This photo appears in your dashboard and Panchayat directory.'}
          </Text>

          {isUploading ? (
            <Box pt="1" aria-label={locale === 'hi' ? 'अपलोड प्रगति' : 'Upload progress'}>
              <ProgressBar value={uploadProgress} size="sm" showPercentage />
            </Box>
          ) : null}

          {pendingFile ? (
            <HStack gap="2" flexWrap="wrap" pt="1">
              <AppButton
                type="button"
                size="sm"
                variant="primary"
                loading={isUploading}
                disabled={busy}
                startIcon={<LuCheck size={14} strokeWidth={ICON_STROKE_WIDTH} />}
                onClick={() => void handleConfirmUpload()}
              >
                {locale === 'hi' ? 'फ़ोटो सहेजें' : 'Save Photo'}
              </AppButton>
              <AppButton
                type="button"
                size="sm"
                variant="outline"
                disabled={busy}
                startIcon={<LuX size={14} strokeWidth={ICON_STROKE_WIDTH} />}
                onClick={clearPending}
              >
                {locale === 'hi' ? 'रद्द करें' : 'Cancel'}
              </AppButton>
              <Text fontSize="0.75rem" color="#667085">
                {pendingFile.name} ({formatFileSize(pendingFile.size)})
              </Text>
            </HStack>
          ) : (
            <HStack gap="2" flexWrap="wrap" pt="1">
              <AppButton
                type="button"
                size="sm"
                variant="outline"
                disabled={busy}
                startIcon={<LuCamera size={14} strokeWidth={ICON_STROKE_WIDTH} />}
                onClick={() => inputRef.current?.click()}
              >
                {hasSavedPhoto
                  ? locale === 'hi'
                    ? 'फ़ोटो बदलें'
                    : 'Change Photo'
                  : locale === 'hi'
                    ? 'फ़ोटो अपलोड करें'
                    : 'Upload Photo'}
              </AppButton>

              {hasSavedPhoto && onRemove ? (
                <AppButton
                  type="button"
                  size="sm"
                  variant="ghost"
                  loading={isRemoving}
                  disabled={busy}
                  startIcon={<LuTrash2 size={14} strokeWidth={ICON_STROKE_WIDTH} />}
                  onClick={() => void handleRemove()}
                >
                  {locale === 'hi' ? 'हटाएं' : 'Remove'}
                </AppButton>
              ) : null}
            </HStack>
          )}

          {errorMessage ? (
            <Text role="alert" fontSize="0.75rem" fontWeight="600" color="#B91C1C">
              {errorMessage}
            </Text>
          ) : null}
        </Stack>
      </HStack>
    </Box>
  );
}
