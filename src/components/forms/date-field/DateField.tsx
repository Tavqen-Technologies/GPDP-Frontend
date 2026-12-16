'use client';

import { forwardRef } from 'react';
import { TextField } from '../text-field';
import type { DateFieldProps } from './DateField.types';

export const DateField = forwardRef<HTMLInputElement, DateFieldProps>(
  function DateField(props, ref) {
    return <TextField ref={ref} type="date" {...props} />;
  },
);
