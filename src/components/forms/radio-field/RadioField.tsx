'use client';

import { RadioGroup, Stack } from '@chakra-ui/react';
import { useId } from 'react';
import { FormField } from '../form-field';
import type { RadioFieldProps } from './RadioField.types';

export function RadioField({
  id,
  name,
  label,
  options,
  value,
  defaultValue,
  onChange,
  onBlur,
  orientation = 'vertical',
  required = false,
  disabled = false,
  readOnly = false,
  error,
  helperText,
  size = 'md',
}: RadioFieldProps) {
  const generatedId = useId();
  const groupId = id ?? generatedId;

  return (
    <FormField
      id={groupId}
      label={label}
      error={error}
      helperText={helperText}
      required={required}
      disabled={disabled}
      readOnly={readOnly}
    >
      <RadioGroup.Root
        name={name}
        size={size}
        value={value}
        defaultValue={defaultValue}
        disabled={disabled}
        readOnly={readOnly}
        onValueChange={(details) => {
          if (details.value !== null) {
            onChange?.(details.value);
          }
        }}
        onBlur={onBlur}
      >
        <Stack
          direction={orientation === 'horizontal' ? { base: 'column', sm: 'row' } : 'column'}
          gap={orientation === 'horizontal' ? 4 : 2}
          flexWrap="wrap"
        >
          {options.map((option) => (
            <RadioGroup.Item key={option.value} value={option.value} disabled={option.disabled}>
              <RadioGroup.ItemHiddenInput />
              <RadioGroup.ItemControl />
              <RadioGroup.ItemText>{option.label}</RadioGroup.ItemText>
            </RadioGroup.Item>
          ))}
        </Stack>
      </RadioGroup.Root>
    </FormField>
  );
}
