import type { SelectOption } from '@/components/forms/select-field';

export interface FilterDefinition {
  id: string;
  label: string;
  placeholder?: string;
  options: readonly SelectOption[];
}

export type FilterValues = Record<string, string>;

export interface FilterSelectProps {
  filter: FilterDefinition;
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}

export interface ActiveFilterChipsProps {
  filters: readonly FilterDefinition[];
  values: FilterValues;
  onRemove: (filterId: string) => void;
  removeLabelPrefix?: string;
}

export interface ClearFiltersProps {
  label?: string;
  onClear: () => void;
  disabled?: boolean;
}

export interface FilterBarProps {
  filters: readonly FilterDefinition[];
  values: FilterValues;
  onChange: (filterId: string, value: string) => void;
  onClearAll: () => void;
  filterButtonLabel?: string;
  clearAllLabel?: string;
  applyLabel?: string;
  disabled?: boolean;
}
