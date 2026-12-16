'use client';

import { Box, Flex, HStack, Image, SimpleGrid, Stack, Text } from '@chakra-ui/react';
import { Camera, ImagePlus, Trash2 } from 'lucide-react';
import { useEffect, useId, useRef, useState, type ChangeEvent } from 'react';
import { ProgressBar } from '@/components/data-display/progress-bar';
import { AppButton } from '@/components/ui/button';
import { AppIconButton } from '@/components/ui/icon-button';
import { UPLOAD_CONFIG } from '@/config/upload.config';
import { ICON_SIZES, ICON_STROKE_WIDTH } from '@/theme';
import { formatFileSize } from '@/utils/format-file-size';
import { validateFile } from '@/utils/validate-file';
import { FormField } from '../form-field';
import type { ImageUploadProps, SelectedImageItem } from './ImageUpload.types';

const IMAGE_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;

/**
 * Frontend-only image selection & preview component.
 * Validates file count, size, and type, and revokes object URLs on removal/unmount.
 * Real uploads and virus/content scanning must be enforced by the future backend.
 */
export function ImageUpload({
  id,
  label,
  helperText,
  error,
  value,
  onChange,
  maxFiles = UPLOAD_CONFIG.maxFilesPerSubmission,
  maxFileSizeBytes = UPLOAD_CONFIG.maxFileSizeBytes,
  disabled = false,
  allowCamera = true,
  uploadProgress,
  labels,
}: ImageUploadProps) {
  const generatedId = useId();
  const fieldId = id ?? generatedId;
  const galleryInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);

  const [internalItems, setInternalItems] = useState<SelectedImageItem[]>([]);
  const [localError, setLocalError] = useState<string | undefined>(undefined);
  const items = value ?? internalItems;
  const itemsRef = useRef<readonly SelectedImageItem[]>(items);

  useEffect(() => {
    itemsRef.current = items;
  }, [items]);

  useEffect(() => {
    return () => {
      if (value === undefined) {
        itemsRef.current.forEach((item) => URL.revokeObjectURL(item.previewUrl));
      }
    };
  }, [value]);

  const updateItems = (next: SelectedImageItem[]) => {
    if (value === undefined) {
      setInternalItems(next);
    }
    onChange?.(next);
  };

  const handleFilesSelected = (event: ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(event.target.files ?? []);
    event.target.value = '';
    if (selectedFiles.length === 0 || disabled) {
      return;
    }

    setLocalError(undefined);

    if (items.length + selectedFiles.length > maxFiles) {
      setLocalError(labels?.maxFilesReached ?? `Maximum ${maxFiles} images allowed.`);
      return;
    }

    const accepted: SelectedImageItem[] = [];
    for (const file of selectedFiles) {
      if (!(IMAGE_MIME_TYPES as readonly string[]).includes(file.type)) {
        setLocalError(labels?.invalidType ?? 'Unsupported image type.');
        continue;
      }

      if (file.size > maxFileSizeBytes) {
        setLocalError(
          labels?.fileTooLarge ?? `File exceeds ${formatFileSize(maxFileSizeBytes)} limit.`,
        );
        continue;
      }

      const check = validateFile(file);
      if (!check.valid) {
        setLocalError(labels?.invalidType ?? 'Invalid image file.');
        continue;
      }

      accepted.push({
        id: `${file.name}-${file.size}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        file,
        previewUrl: URL.createObjectURL(file),
      });
    }

    if (accepted.length > 0) {
      updateItems([...items, ...accepted]);
    }
  };

  const handleRemove = (targetId: string) => {
    const removed = items.find((item) => item.id === targetId);
    if (removed) {
      URL.revokeObjectURL(removed.previewUrl);
    }
    setLocalError(undefined);
    updateItems(items.filter((item) => item.id !== targetId));
  };

  const displayedError = error ?? localError;
  const isAtLimit = items.length >= maxFiles;

  return (
    <FormField
      id={fieldId}
      label={label}
      error={displayedError}
      helperText={helperText}
      disabled={disabled}
    >
      <Stack gap={3} width="full">
        <input
          ref={galleryInputRef}
          id={fieldId}
          type="file"
          accept={IMAGE_MIME_TYPES.join(',')}
          multiple={maxFiles > 1}
          disabled={disabled || isAtLimit}
          style={{ display: 'none' }}
          onChange={handleFilesSelected}
        />

        {allowCamera ? (
          <input
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            disabled={disabled || isAtLimit}
            style={{ display: 'none' }}
            onChange={handleFilesSelected}
          />
        ) : null}

        <HStack gap={3} flexWrap="wrap">
          <AppButton
            variant="outline"
            size="md"
            disabled={disabled || isAtLimit}
            startIcon={<ImagePlus size={ICON_SIZES.md} strokeWidth={ICON_STROKE_WIDTH} />}
            onClick={() => galleryInputRef.current?.click()}
          >
            {labels?.selectImages ?? `Select images (${items.length}/${maxFiles})`}
          </AppButton>

          {allowCamera ? (
            <AppButton
              variant="ghost"
              size="md"
              disabled={disabled || isAtLimit}
              startIcon={<Camera size={ICON_SIZES.md} strokeWidth={ICON_STROKE_WIDTH} />}
              onClick={() => cameraInputRef.current?.click()}
            >
              {labels?.takePhoto ?? 'Camera'}
            </AppButton>
          ) : null}
        </HStack>

        {items.length > 0 ? (
          <SimpleGrid columns={{ base: 1, sm: 2, md: 3 }} gap={3} width="full">
            {items.map((item) => {
              const progress = uploadProgress?.[item.id];
              return (
                <Box
                  key={item.id}
                  borderWidth="1px"
                  borderColor="border.default"
                  borderRadius="md"
                  overflow="hidden"
                  bg="bg.surface"
                >
                  <Box position="relative" bg="bg.subtle" h="140px">
                    <Image
                      src={item.previewUrl}
                      alt={item.file.name}
                      objectFit="cover"
                      w="full"
                      h="full"
                    />
                  </Box>
                  <Stack gap={2} p={2.5}>
                    <Flex align="center" justify="space-between" gap={2}>
                      <Stack gap={0} minW={0} flex="1">
                        <Text textStyle="caption" fontWeight="medium" truncate>
                          {item.file.name}
                        </Text>
                        <Text textStyle="caption" color="fg.subtle">
                          {formatFileSize(item.file.size)}
                        </Text>
                      </Stack>
                      <AppIconButton
                        aria-label={`${labels?.removeImage ?? 'Remove'} ${item.file.name}`}
                        size="sm"
                        variant="ghost"
                        disabled={disabled}
                        icon={<Trash2 size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} />}
                        onClick={() => handleRemove(item.id)}
                      />
                    </Flex>
                    {typeof progress === 'number' ? (
                      <ProgressBar value={progress} size="sm" showPercentage />
                    ) : null}
                  </Stack>
                </Box>
              );
            })}
          </SimpleGrid>
        ) : null}
      </Stack>
    </FormField>
  );
}
