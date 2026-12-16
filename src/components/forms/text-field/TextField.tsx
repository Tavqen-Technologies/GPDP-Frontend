'use client';

import { Box, Input } from '@chakra-ui/react';
import { forwardRef, useId } from 'react';
import { FormField } from '../form-field';
import type { TextFieldProps } from './TextField.types';

export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(function TextField(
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
    startElement,
    endElement,
    ...rest
  },
  ref,
) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const currentLength = typeof value === 'string' ? value.length : 0;

  return (
    <FormField
      id={inputId}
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
      <Box position="relative" width="full">
        {startElement ? (
          <Box
            position="absolute"
            insetInlineStart={3}
            top="50%"
            transform="translateY(-50%)"
            zIndex={1}
            display="inline-flex"
            alignItems="center"
            color="fg.muted"
            pointerEvents="none"
          >
            {startElement}
          </Box>
        ) : null}

        <Input
          ref={ref}
          id={inputId}
          name={name}
          size={size}
          maxLength={maxLength}
          value={value}
          defaultValue={defaultValue}
          ps={startElement ? 10 : undefined}
          pe={endElement ? 10 : undefined}
          aria-invalid={Boolean(error) || undefined}
          {...rest}
        />

        {endElement ? (
          <Box
            position="absolute"
            insetInlineEnd={3}
            top="50%"
            transform="translateY(-50%)"
            zIndex={1}
            display="inline-flex"
            alignItems="center"
            color="fg.muted"
          >
            {endElement}
          </Box>
        ) : null}
      </Box>
    </FormField>
  );
});
