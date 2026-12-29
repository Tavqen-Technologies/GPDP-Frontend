import { createListCollection, Portal, Select } from '@chakra-ui/react';
import { LuCheck, LuChevronDown } from 'react-icons/lu';
import { useId, useMemo } from 'react';
import { ICON_SIZES, ICON_STROKE_WIDTH } from '@/theme';
import { FormField } from '../form-field';
import type { SelectFieldProps } from './SelectField.types';

export function SelectField({
  id,
  name,
  label,
  placeholder,
  options,
  value,
  defaultValue,
  onChange,
  onBlur,
  required = false,
  disabled = false,
  readOnly = false,
  error,
  helperText,
  size = 'md',
}: SelectFieldProps) {
  const generatedId = useId();
  const selectId = id ?? generatedId;

  const collection = useMemo(
    () =>
      createListCollection({
        items: options.map((opt) => ({
          label: opt.label,
          value: opt.value,
          disabled: opt.disabled,
        })),
      }),
    [options],
  );

  return (
    <FormField
      id={selectId}
      label={label}
      error={error}
      helperText={helperText}
      required={required}
      disabled={disabled}
      readOnly={readOnly}
    >
      <Select.Root
        collection={collection}
        size={size}
        name={name}
        disabled={disabled || readOnly}
        invalid={Boolean(error)}
        value={value !== undefined ? (value ? [value] : []) : undefined}
        defaultValue={defaultValue ? [defaultValue] : undefined}
        onValueChange={(details) => {
          onChange?.(details.value[0] ?? '');
        }}
        onOpenChange={(details) => {
          if (!details.open) {
            onBlur?.();
          }
        }}
      >
        <Select.HiddenSelect id={selectId} />
        <Select.Control>
          <Select.Trigger>
            <Select.ValueText placeholder={placeholder} />
          </Select.Trigger>
          <Select.IndicatorGroup>
            <Select.Indicator>
              <LuChevronDown
                size={ICON_SIZES.sm}
                strokeWidth={ICON_STROKE_WIDTH}
                aria-hidden="true"
              />
            </Select.Indicator>
          </Select.IndicatorGroup>
        </Select.Control>
        <Portal>
          <Select.Positioner zIndex="modalDropdown">
            <Select.Content zIndex="modalDropdown">
              {collection.items.map((item) => (
                <Select.Item key={item.value} item={item}>
                  <Select.ItemText>{item.label}</Select.ItemText>
                  <Select.ItemIndicator>
                    <LuCheck size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
                  </Select.ItemIndicator>
                </Select.Item>
              ))}
            </Select.Content>
          </Select.Positioner>
        </Portal>
      </Select.Root>
    </FormField>
  );
}
