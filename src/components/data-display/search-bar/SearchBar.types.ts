export interface SearchBarProps {
  id?: string;
  label: string;
  placeholder?: string;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  onSearch?: (query: string) => void;
  debounceMs?: number;
  loading?: boolean;
  showSubmitButton?: boolean;
  submitLabel?: string;
  clearLabel?: string;
  disabled?: boolean;
  embedded?: boolean;
}
