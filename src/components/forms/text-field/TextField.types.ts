import type { InputHTMLAttributes, ReactNode } from 'react';

export type FieldInputSize = 'sm' | 'md' | 'lg' | 'xl';

export interface TextFieldProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'size' | 'color'
> {
  label?: string;
  error?: string;
  helperText?: string;
  size?: FieldInputSize;
  showCharacterCount?: boolean;
  startElement?: ReactNode;
  endElement?: ReactNode;
}
