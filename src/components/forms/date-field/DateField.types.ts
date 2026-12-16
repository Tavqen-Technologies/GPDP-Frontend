import type { TextFieldProps } from '../text-field';

export interface DateFieldProps extends Omit<TextFieldProps, 'type' | 'inputMode'> {
  min?: string;
  max?: string;
}
