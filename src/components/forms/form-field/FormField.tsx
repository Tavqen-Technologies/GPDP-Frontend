'use client';

import { Field, HStack, Text } from '@chakra-ui/react';
import { useId } from 'react';
import type { FormFieldProps } from './FormField.types';

/**
 * Accessible form field wrapper pairing label, required indicator, helper text,
 * validation error message, and optional character counter.
 */
export function FormField({
  id,
  label,
  error,
  helperText,
  required = false,
  disabled = false,
  readOnly = false,
  characterCount,
  children,
}: FormFieldProps) {
  const generatedId = useId();
  const fieldId = id ?? generatedId;

  return (
    <Field.Root
      id={fieldId}
      invalid={Boolean(error)}
      required={required}
      disabled={disabled}
      readOnly={readOnly}
      width="full"
    >
      {label ? (
        <Field.Label>
          {label}
          {required ? <Field.RequiredIndicator /> : null}
        </Field.Label>
      ) : null}

      {children}

      {error ? <Field.ErrorText role="alert">{error}</Field.ErrorText> : null}

      {!error && (helperText || characterCount) ? (
        <HStack justify="space-between" width="full" gap={2}>
          {helperText ? <Field.HelperText>{helperText}</Field.HelperText> : <span />}
          {characterCount ? (
            <Text textStyle="caption" color="fg.muted" ms="auto">
              {characterCount.current}/{characterCount.max}
            </Text>
          ) : null}
        </HStack>
      ) : null}
    </Field.Root>
  );
}
