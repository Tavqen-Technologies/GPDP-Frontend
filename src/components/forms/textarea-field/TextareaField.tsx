'use client';

import { Textarea } from '@chakra-ui/react';
import { forwardRef, useId } from 'react';
import { FormField } from '../form-field';
import type { TextareaFieldProps } from './TextareaField.types';

export const TextareaField = forwardRef<HTMLTextAreaElement, TextareaFieldProps>(
  function TextareaField(
    {
      id,
      name,
      label,
      error,
      helperText,
      required = false,
      disabled = false,
      readOnly = false,
      size = 'md',
      maxLength,
      showCharacterCount = false,
      value,
      defaultValue,
      rows = 4,
      ...rest
    },
    ref,
  ) {
    const generatedId = useId();
    const textareaId = id ?? generatedId;
    const currentLength = typeof value === 'string' ? value.length : 0;

    return (
      <FormField
        id={textareaId}
        label={label}
        error={error}
        helperText={helperText}
        required={required}
        disabled={disabled}
        readOnly={readOnly}
        characterCount={
          showCharacterCount && typeof maxLength === 'number' && typeof value === 'string'
            ? { current: currentLength, max: maxLength }
            : undefined
        }
      >
        <Textarea
          ref={ref}
          id={textareaId}
          name={name}
          size={size}
          rows={rows}
          maxLength={maxLength}
          value={value}
          defaultValue={defaultValue}
          aria-invalid={Boolean(error) || undefined}
          {...rest}
        />
      </FormField>
    );
  },
);
