import { chakra, HStack } from '@chakra-ui/react';
import type { ReactNode } from 'react';

export interface CategoryFilterChipOption {
  value: string;
  label: string;
  icon?: ReactNode;
}

export interface CategoryFilterChipsProps {
  options: readonly CategoryFilterChipOption[];
  selectedValue: string;
  onSelect: (value: string) => void;
  ariaLabel?: string;
}

/**
 * Reusable accessible filter chip bar matching the GPDP citizen design system.
 */
export function CategoryFilterChips({
  options,
  selectedValue,
  onSelect,
  ariaLabel,
}: CategoryFilterChipsProps) {
  return (
    <HStack gap="2" flexWrap="wrap" role="group" aria-label={ariaLabel}>
      {options.map((opt) => {
        const active = selectedValue === opt.value;
        return (
          <chakra.button
            key={opt.value || '__all__'}
            type="button"
            aria-pressed={active}
            onClick={() => onSelect(opt.value)}
            display="inline-flex"
            alignItems="center"
            gap="1.5"
            px="3.5"
            py="1.5"
            minH="36px"
            borderRadius="full"
            borderWidth="1px"
            borderColor={active ? '#E87919' : '#E2E8F0'}
            bg={active ? '#FFF3E5' : '#FFFFFF'}
            color={active ? '#C9610D' : '#12365B'}
            fontSize="0.8125rem"
            fontWeight={active ? '700' : '600'}
            cursor="pointer"
            transition="background-color 150ms ease, border-color 150ms ease, color 150ms ease"
            _hover={{
              bg: active ? '#FDE8D0' : '#EAF2F8',
              borderColor: active ? '#E87919' : '#CBD5E1',
            }}
            _focusVisible={{
              outline: '2px solid #12365B',
              outlineOffset: '2px',
            }}
          >
            {opt.icon}
            <span>{opt.label}</span>
          </chakra.button>
        );
      })}
    </HStack>
  );
}
