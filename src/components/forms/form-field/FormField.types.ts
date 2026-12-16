import type { ReactNode } from 'react';

export interface FormFieldProps {
  id?: string;
  label?: string;
  error?: string;
  helperText?: string;
  required?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  characterCount?: {
    current: number;
    max: number;
  };
  children: ReactNode;
}
