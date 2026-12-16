export interface RadioOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface RadioFieldProps {
  id?: string;
  name?: string;
  label?: string;
  options: readonly RadioOption[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  onBlur?: () => void;
  orientation?: 'horizontal' | 'vertical';
  required?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  error?: string;
  helperText?: string;
  size?: 'sm' | 'md' | 'lg';
}
