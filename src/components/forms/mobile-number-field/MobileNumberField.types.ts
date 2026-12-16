import type { InputHTMLAttributes } from 'react';
import type { FieldInputSize } from '../text-field';

export interface MobileNumberFieldProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'size' | 'type' | 'maxLength' | 'color'
> {
  label?: string;
  error?: string;
  helperText?: string;
  size?: FieldInputSize;
  showCountryCode?: boolean;
  onValueChange?: (digits: string) => void;
}
