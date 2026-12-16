'use client';

import { Box, Flex, HStack, Stack, Text } from '@chakra-ui/react';
import { FileText, Trash2, Upload } from 'lucide-react';
import { useId, useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import { AppButton } from '@/components/ui/button';
import { AppIconButton } from '@/components/ui/icon-button';
import { UPLOAD_CONFIG } from '@/config/upload.config';
import { ICON_SIZES, ICON_STROKE_WIDTH } from '@/theme';
import { formatFileSize } from '@/utils/format-file-size';
import { validateFile } from '@/utils/validate-file';
import { FormField } from '../form-field';
import type { DocumentUploadProps, SelectedDocumentItem } from './DocumentUpload.types';

/**
 * Frontend-only document selection component (PDF and approved image formats).
 * Supports drag-and-drop with accessible file picker fallback. Does not auto-upload.
 */
export function DocumentUpload({
  id,
  label,
  helperText,
  error,
  value,
  onChange,
  acceptedMimeTypes = UPLOAD_CONFIG.allowedMimeTypes,
  maxFiles = UPLOAD_CONFIG.maxFilesPerSubmission,
  maxFileSizeBytes = UPLOAD_CONFIG.maxFileSizeBytes,
  disabled = false,
  labels,
}: DocumentUploadProps) {
  const generatedId = useId();
  const fieldId = id ?? generatedId;
  const inputRef = useRef<HTMLInputElement | null>(null);

  const [internalItems, setInternalItems] = useState<SelectedDocumentItem[]>([]);
  const [localError, setLocalError] = useState<string | undefined>(undefined);
  const [isDragging, setIsDragging] = useState(false);

  const items = value ?? internalItems;

  const updateItems = (next: SelectedDocumentItem[]) => {
    if (value === undefined) {
      setInternalItems(next);
    }
    onChange?.(next);
  };

  const processFiles = (files: File[]) => {
    if (files.length === 0 || disabled) {
      return;
    }

    setLocalError(undefined);
    if (items.length + files.length > maxFiles) {
      setLocalError(labels?.maxFilesReached ?? `Maximum ${maxFiles} documents allowed.`);
      return;
    }

    const accepted: SelectedDocumentItem[] = [];
    for (const file of files) {
      if (!acceptedMimeTypes.includes(file.type)) {
        setLocalError(labels?.invalidFile ?? 'Unsupported document file type.');
        continue;
      }

      if (file.size > maxFileSizeBytes) {
        setLocalError(
          labels?.invalidFile ?? `File exceeds ${formatFileSize(maxFileSizeBytes)} limit.`,
        );
        continue;
      }

      const check = validateFile(file);
      if (!check.valid) {
        setLocalError(labels?.invalidFile ?? 'Invalid document file.');
        continue;
      }

      accepted.push({
        id: `${file.name}-${file.size}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        file,
      });
    }

    if (accepted.length > 0) {
      updateItems([...items, ...accepted]);
    }
  };

  const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(event.target.files ?? []);
    event.target.value = '';
    processFiles(selected);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    if (disabled) {
      return;
    }
    processFiles(Array.from(event.dataTransfer.files ?? []));
  };

  const handleRemove = (targetId: string) => {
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
          ref={inputRef}
          id={fieldId}
          type="file"
          accept={acceptedMimeTypes.join(',')}
          multiple={maxFiles > 1}
          disabled={disabled || isAtLimit}
          style={{ display: 'none' }}
          onChange={handleInputChange}
        />

        <Box
          layerStyle="fileUploadDropzone"
          borderColor={isDragging ? 'border.focus' : undefined}
          bg={isDragging ? 'action.primary.subtle' : undefined}
          onDragOver={(e) => {
            e.preventDefault();
            if (!disabled && !isAtLimit) {
              setIsDragging(true);
            }
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
        >
          <Stack align="center" gap={2.5} textAlign="center">
            <Box color="action.primary" aria-hidden="true">
              <Upload size={ICON_SIZES.lg} strokeWidth={ICON_STROKE_WIDTH} />
            </Box>
            <Text textStyle="bodySmall" color="fg.muted">
              {labels?.dropzoneText ??
                `PDF, JPG, PNG, WebP (Max ${formatFileSize(maxFileSizeBytes)})`}
            </Text>
            <AppButton
              variant="outline"
              size="sm"
              disabled={disabled || isAtLimit}
              onClick={() => inputRef.current?.click()}
            >
              {labels?.browseButton ?? `Choose file (${items.length}/${maxFiles})`}
            </AppButton>
          </Stack>
        </Box>

        {items.length > 0 ? (
          <Stack gap={2} width="full">
            {items.map((item) => (
              <Flex
                key={item.id}
                align="center"
                justify="space-between"
                gap={3}
                p={3}
                borderWidth="1px"
                borderColor="border.default"
                borderRadius="md"
                bg="bg.surface"
              >
                <HStack gap={2.5} minW={0} flex="1">
                  <Box color="action.primary" flexShrink={0} aria-hidden="true">
                    <FileText size={ICON_SIZES.md} strokeWidth={ICON_STROKE_WIDTH} />
                  </Box>
                  <Stack gap={0} minW={0}>
                    <Text textStyle="bodySmall" fontWeight="medium" truncate>
                      {item.file.name}
                    </Text>
                    <Text textStyle="caption" color="fg.subtle">
                      {formatFileSize(item.file.size)}
                    </Text>
                  </Stack>
                </HStack>

                <AppIconButton
                  aria-label={`${labels?.removeFile ?? 'Remove'} ${item.file.name}`}
                  size="sm"
                  variant="ghost"
                  disabled={disabled}
                  icon={<Trash2 size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} />}
                  onClick={() => handleRemove(item.id)}
                />
              </Flex>
            ))}
          </Stack>
        ) : null}
      </Stack>
    </FormField>
  );
}
