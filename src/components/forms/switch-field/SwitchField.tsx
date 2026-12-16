'use client';

import { Switch } from '@chakra-ui/react';
import { forwardRef, useId } from 'react';
import { FormField } from '../form-field';
import type { SwitchFieldProps } from './SwitchField.types';

export const SwitchField = forwardRef<HTMLInputElement, SwitchFieldProps>(function SwitchField(
  {
    id,
    name,
    label,
    checked,
    defaultChecked,
    onCheckedChange,
    onBlur,
    required = false,
    disabled = false,
    readOnly = false,
    error,
    helperText,
  },
  ref,
) {
  const generatedId = useId();
  const switchId = id ?? generatedId;

  return (
    <FormField
      id={switchId}
      error={error}
      helperText={helperText}
      required={required}
      disabled={disabled}
      readOnly={readOnly}
    >
      <Switch.Root
        name={name}
        checked={checked}
        defaultChecked={defaultChecked}
        disabled={disabled}
        readOnly={readOnly}
        invalid={Boolean(error)}
        onCheckedChange={(details) => onCheckedChange?.(details.checked)}
      >
        <Switch.HiddenInput ref={ref} id={switchId} onBlur={onBlur} />
        <Switch.Control>
          <Switch.Thumb />
        </Switch.Control>
        <Switch.Label>{label}</Switch.Label>
      </Switch.Root>
    </FormField>
  );
});
