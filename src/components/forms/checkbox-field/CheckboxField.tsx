'use client';

import { Checkbox } from '@chakra-ui/react';
import { forwardRef, useId, useRef } from 'react';
import { FormField } from '../form-field';
import type { CheckboxFieldProps } from './CheckboxField.types';

export const CheckboxField = forwardRef<HTMLInputElement, CheckboxFieldProps>(
  function CheckboxField(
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
      size = 'md',
      value,
    },
    ref,
  ) {
    const generatedId = useId();
    const fieldId = id ?? generatedId;
    const handledByRootRef = useRef(false);

    const emitChange = (nextChecked: boolean) => {
      onCheckedChange?.(nextChecked);
    };

    return (
      <FormField
        id={fieldId}
        error={error}
        helperText={helperText}
        required={required}
        disabled={disabled}
        readOnly={readOnly}
      >
        <Checkbox.Root
          size={size}
          name={name}
          checked={checked}
          defaultChecked={defaultChecked}
          disabled={disabled}
          readOnly={readOnly}
          invalid={Boolean(error)}
          value={typeof value === 'string' ? value : 'on'}
          onCheckedChange={(details) => {
            handledByRootRef.current = true;
            queueMicrotask(() => {
              handledByRootRef.current = false;
            });
            emitChange(details.checked === true);
          }}
        >
          <Checkbox.HiddenInput
            ref={ref}
            onBlur={onBlur}
            onChange={(event) => {
              if (!handledByRootRef.current) {
                emitChange(event.currentTarget.checked);
              }
            }}
          />
          <Checkbox.Control />
          <Checkbox.Label>{label}</Checkbox.Label>
        </Checkbox.Root>
      </FormField>
    );
  },
);
