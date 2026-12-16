'use client';

import { Box, Flex, HStack, Skeleton, Stack, Text } from '@chakra-ui/react';
import { Minus, TrendingDown, TrendingUp } from 'lucide-react';
import { ICON_SIZES, ICON_STROKE_WIDTH } from '@/theme';
import type { StatCardProps, StatTrend } from './StatCard.types';

const TREND_COLOR: Record<StatTrend, string> = {
  up: 'status.success.fg',
  down: 'status.error.fg',
  neutral: 'fg.muted',
};

export function StatCard({
  title,
  value,
  icon,
  supportingText,
  trend,
  percentage,
  loading = false,
}: StatCardProps) {
  if (loading) {
    return (
      <Box layerStyle="statCard" aria-busy="true">
        <Stack gap={3}>
          <Skeleton height="16px" width="55%" />
          <Skeleton height="32px" width="40%" />
          <Skeleton height="14px" width="75%" />
        </Stack>
      </Box>
    );
  }

  const TrendIcon = trend === 'up' ? TrendingUp : trend === 'down' ? TrendingDown : Minus;

  return (
    <Box layerStyle="statCard">
      <Stack gap={2.5}>
        <Flex align="center" justify="space-between" gap={3}>
          <Text textStyle="label" color="fg.muted">
            {title}
          </Text>
          {icon ? (
            <Box color="action.primary" flexShrink={0} aria-hidden="true">
              {icon}
            </Box>
          ) : null}
        </Flex>

        <Text textStyle="heading1" fontWeight="bold" color="fg.default">
          {value}
        </Text>

        {supportingText || percentage ? (
          <HStack gap={2} flexWrap="wrap">
            {percentage && trend ? (
              <HStack gap={1} color={TREND_COLOR[trend]}>
                <TrendIcon
                  size={ICON_SIZES.sm}
                  strokeWidth={ICON_STROKE_WIDTH}
                  aria-hidden="true"
                />
                <Text textStyle="caption" fontWeight="semibold">
                  {percentage}
                </Text>
              </HStack>
            ) : null}
            {supportingText ? (
              <Text textStyle="caption" color="fg.muted">
                {supportingText}
              </Text>
            ) : null}
          </HStack>
        ) : null}
      </Stack>
    </Box>
  );
}
