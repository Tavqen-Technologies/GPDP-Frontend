export interface OTPInputProps {
  id?: string;
  name?: string;
  label?: string;
  length?: number;
  value?: string;
  defaultValue?: string;
  onChange?: (otp: string) => void;
  onComplete?: (otp: string) => void;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  error?: string;
  helperText?: string;
  masked?: boolean;
}
