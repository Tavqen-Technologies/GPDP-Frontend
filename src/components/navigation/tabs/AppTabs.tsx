import { Box, Tabs } from '@chakra-ui/react';
import type { ReactNode } from 'react';

export interface AppTabItem {
  value: string;
  label: string;
  content: ReactNode;
  disabled?: boolean;
}

export interface AppTabsProps {
  items: readonly AppTabItem[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  variant?: 'line' | 'enclosed' | 'outline' | 'subtle';
}

export function AppTabs({
  items,
  value,
  defaultValue,
  onValueChange,
  variant = 'line',
}: AppTabsProps) {
  const initial = defaultValue ?? items[0]?.value;

  return (
    <Tabs.Root
      value={value}
      defaultValue={value === undefined ? initial : undefined}
      variant={variant}
      onValueChange={(details) => onValueChange?.(details.value)}
      width="full"
    >
      <Box overflowX="auto">
        <Tabs.List flexWrap="nowrap" minW="max-content" gap="1.5" borderColor="#E7EDF3">
          {items.map((item) => (
            <Tabs.Trigger
              key={item.value}
              value={item.value}
              disabled={item.disabled}
              minH="touchTarget"
              whiteSpace="nowrap"
              px="4"
              borderRadius="12px"
              fontWeight="600"
              color="#111827"
              _hover={{
                bg: '#EBF2F9',
                color: '#0F3D6E',
              }}
              _selected={{
                bg: '#EBF2F9',
                color: '#0F3D6E',
                borderWidth: '1px',
                borderColor: '#0F3D6E',
              }}
            >
              {item.label}
            </Tabs.Trigger>
          ))}
        </Tabs.List>
      </Box>

      {items.map((item) => (
        <Tabs.Content key={item.value} value={item.value} pt={4}>
          {item.content}
        </Tabs.Content>
      ))}
    </Tabs.Root>
  );
}
