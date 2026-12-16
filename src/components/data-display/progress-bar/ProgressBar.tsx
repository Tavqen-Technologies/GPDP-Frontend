'use client';

import { HStack, Progress, Stack, Text } from '@chakra-ui/react';
import type { SemanticStatusTone } from '@/theme';
import type { ProgressBarProps } from './ProgressBar.types';

const STATUS_RANGE_COLOR: Record<SemanticStatusTone, string> = {
  info: 'action.primary',
  success: 'status.success',
  warning: 'status.warning',
  error: 'status.error',
  neutral: 'neutral.600',
};

export function ProgressBar({
  value,
  min = 0,
  max = 100,
  label,
  showPercentage = true,
  size = 'md',
  status = 'info',
}: ProgressBarProps) {
  const safeSpan = max - min > 0 ? max - min : 100;
  const clamped = Math.min(max, Math.max(min, value));
  const percentage = Math.round(((clamped - min) / safeSpan) * 100);

  return (
    <Progress.Root value={clamped} min={min} max={max} size={size} width="full">
      <Stack gap={1.5}>
        {label || showPercentage ? (
          <HStack justify="space-between" gap={2}>
            {label ? <Progress.Label textStyle="label">{label}</Progress.Label> : <span />}
            {showPercentage ? (
              <Text textStyle="caption" fontWeight="semibold" color="fg.muted">
                {percentage}%
              </Text>
            ) : null}
          </HStack>
        ) : null}
        <Progress.Track borderRadius="full" bg="bg.subtle">
          <Progress.Range borderRadius="full" bg={STATUS_RANGE_COLOR[status]} />
        </Progress.Track>
      </Stack>
    </Progress.Root>
  );
}
