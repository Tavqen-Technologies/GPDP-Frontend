'use client';

import { Box, Drawer, Flex, HStack, Portal, Stack, Text } from '@chakra-ui/react';
import { SlidersHorizontal, X } from 'lucide-react';
import { useState } from 'react';
import { SelectField } from '@/components/forms/select-field';
import { AppButton } from '@/components/ui/button';
import { AppIconButton } from '@/components/ui/icon-button';
import { ICON_SIZES, ICON_STROKE_WIDTH } from '@/theme';
import type {
  ActiveFilterChipsProps,
  ClearFiltersProps,
  FilterBarProps,
  FilterSelectProps,
} from './FilterBar.types';

export function FilterSelect({ filter, value, onChange, disabled }: FilterSelectProps) {
  return (
    <Box minW={{ base: 'full', md: '180px' }}>
      <SelectField
        label={filter.label}
        placeholder={filter.placeholder}
        options={filter.options}
        value={value}
        onChange={onChange}
        disabled={disabled}
        size="sm"
      />
    </Box>
  );
}

export function ClearFilters({
  label = 'Clear all',
  onClear,
  disabled = false,
}: ClearFiltersProps) {
  return (
    <AppButton variant="ghost" size="sm" onClick={onClear} disabled={disabled}>
      {label}
    </AppButton>
  );
}

export function ActiveFilterChips({
  filters,
  values,
  onRemove,
  removeLabelPrefix = 'Remove filter',
}: ActiveFilterChipsProps) {
  const activeItems = filters
    .map((filter) => {
      const selectedValue = values[filter.id];
      if (!selectedValue) {
        return null;
      }
      const option = filter.options.find((opt) => opt.value === selectedValue);
      return {
        filterId: filter.id,
        filterLabel: filter.label,
        valueLabel: option?.label ?? selectedValue,
      };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  if (activeItems.length === 0) {
    return null;
  }

  return (
    <Flex wrap="wrap" gap={2} align="center">
      {activeItems.map((item) => (
        <HStack
          key={item.filterId}
          gap={1.5}
          ps={3}
          pe={1}
          py={1}
          borderRadius="full"
          bg="action.primary.subtle"
          borderWidth="1px"
          borderColor="primary.200"
        >
          <Text textStyle="caption" fontWeight="medium" color="fg.default">
            {item.filterLabel}: {item.valueLabel}
          </Text>
          <AppIconButton
            aria-label={`${removeLabelPrefix} ${item.filterLabel}`}
            size="sm"
            variant="ghost"
            icon={<X size={14} strokeWidth={ICON_STROKE_WIDTH} />}
            onClick={() => onRemove(item.filterId)}
          />
        </HStack>
      ))}
    </Flex>
  );
}

export function FilterBar({
  filters,
  values,
  onChange,
  onClearAll,
  filterButtonLabel = 'Filters',
  clearAllLabel = 'Clear all',
  applyLabel = 'Done',
  disabled = false,
}: FilterBarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const activeCount = filters.filter((f) => Boolean(values[f.id])).length;

  return (
    <Stack gap={3} width="full">
      {/* Desktop inline filters */}
      <Flex display={{ base: 'none', md: 'flex' }} wrap="wrap" align="flex-end" gap={3}>
        {filters.map((filter) => (
          <FilterSelect
            key={filter.id}
            filter={filter}
            value={values[filter.id] ?? ''}
            onChange={(val) => onChange(filter.id, val)}
            disabled={disabled}
          />
        ))}
        {activeCount > 0 ? (
          <ClearFilters label={clearAllLabel} onClear={onClearAll} disabled={disabled} />
        ) : null}
      </Flex>

      {/* Mobile filter drawer trigger */}
      <HStack display={{ base: 'flex', md: 'none' }} justify="space-between" gap={2}>
        <AppButton
          variant="outline"
          size="sm"
          disabled={disabled}
          startIcon={<SlidersHorizontal size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} />}
          onClick={() => setMobileOpen(true)}
        >
          {activeCount > 0 ? `${filterButtonLabel} (${activeCount})` : filterButtonLabel}
        </AppButton>

        {activeCount > 0 ? (
          <ClearFilters label={clearAllLabel} onClear={onClearAll} disabled={disabled} />
        ) : null}
      </HStack>

      <Drawer.Root
        open={mobileOpen}
        placement="bottom"
        onOpenChange={(details) => setMobileOpen(details.open)}
      >
        <Portal>
          <Drawer.Backdrop />
          <Drawer.Positioner>
            <Drawer.Content borderTopRadius="xl">
              <Drawer.Header>
                <Drawer.Title>{filterButtonLabel}</Drawer.Title>
                <Drawer.CloseTrigger asChild>
                  <AppIconButton
                    aria-label="Close"
                    size="sm"
                    variant="ghost"
                    icon={<X size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} />}
                  />
                </Drawer.CloseTrigger>
              </Drawer.Header>
              <Drawer.Body>
                <Stack gap={4}>
                  {filters.map((filter) => (
                    <FilterSelect
                      key={filter.id}
                      filter={filter}
                      value={values[filter.id] ?? ''}
                      onChange={(val) => onChange(filter.id, val)}
                      disabled={disabled}
                    />
                  ))}
                </Stack>
              </Drawer.Body>
              <Drawer.Footer>
                <HStack width="full" justify="space-between" gap={3}>
                  <ClearFilters label={clearAllLabel} onClear={onClearAll} disabled={disabled} />
                  <AppButton variant="primary" size="md" onClick={() => setMobileOpen(false)}>
                    {applyLabel}
                  </AppButton>
                </HStack>
              </Drawer.Footer>
            </Drawer.Content>
          </Drawer.Positioner>
        </Portal>
      </Drawer.Root>

      <ActiveFilterChips
        filters={filters}
        values={values}
        onRemove={(filterId) => onChange(filterId, '')}
      />
    </Stack>
  );
}
