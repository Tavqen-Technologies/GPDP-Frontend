'use client';

import { Box, Flex, HStack, Stack, Text } from '@chakra-ui/react';
import type { SarpanchMonthlyComplaintPoint } from '../types';
import type { AppLocale } from '@/types';

/**
 * Pastel Bar Chart for Monthly Open Complaints matching PDF Pages 01, 16, 23, 38.
 * Uses #5288E8 primary bar color and #E8EFFF subtle grid/track styling.
 */
export function SarpanchComplaintsBarChart({
  points,
  locale,
}: {
  points: SarpanchMonthlyComplaintPoint[];
  locale: AppLocale;
}) {
  const maxVal = Math.max(...points.map((p) => p.open), 28);

  return (
    <Box w="full" minW="0" pt="1">
      <Flex
        alignItems="flex-end"
        justifyContent="space-between"
        gap={{ base: '2', md: '3' }}
        h={{ base: '164px', md: '188px' }}
        px={{ base: '1', md: '3' }}
        pb="2"
        borderBottomWidth="1px"
        borderColor="#E4EAF5"
        role="img"
        aria-label={locale === 'hi' ? 'मासिक खुली शिकायतें चार्ट' : 'Monthly Open Complaints Chart'}
      >
        {points.map((point) => {
          const heightPercent = Math.max(Math.round((point.open / maxVal) * 100), 14);
          return (
            <Flex
              key={point.monthKey}
              direction="column"
              alignItems="center"
              justifyContent="flex-end"
              flex="1"
              minW="0"
              h="full"
              gap="1.5"
            >
              <Text fontSize="0.75rem" fontWeight="700" color="#27364D" lineHeight="1.2">
                {point.open}
              </Text>
              <Box
                w="full"
                maxW={{ base: '28px', md: '44px' }}
                h={`${heightPercent}%`}
                borderTopRadius="8px"
                bg="#5288E8"
                transition="height 220ms ease, background 150ms ease"
                _hover={{ bg: '#3768C9' }}
                title={`${point.label[locale]}: ${point.open}`}
              />
            </Flex>
          );
        })}
      </Flex>

      <Flex
        justifyContent="space-between"
        gap={{ base: '2', md: '3' }}
        px={{ base: '1', md: '3' }}
        pt="2"
      >
        {points.map((point) => (
          <Text
            key={`${point.monthKey}-lbl`}
            flex="1"
            minW="0"
            textAlign="center"
            fontSize="0.75rem"
            fontWeight="500"
            color="#58677D"
            whiteSpace="nowrap"
            overflow="hidden"
            textOverflow="ellipsis"
          >
            {point.label[locale]}
          </Text>
        ))}
      </Flex>

      <HStack justifyContent="center" gap="4" pt="3">
        <HStack gap="1.5">
          <Box w="10px" h="10px" borderRadius="3px" bg="#5288E8" />
          <Text fontSize="0.75rem" fontWeight="600" color="#475569">
            {locale === 'hi' ? 'मासिक खुली शिकायतें' : 'Monthly Open Complaints'}
          </Text>
        </HStack>
      </HStack>
    </Box>
  );
}

/**
 * Pastel Budget Donut Chart matching PDF Pages 01, 09, 23, 31.
 * Expenditure fill: #5288E8, Remaining budget: #FFD3A5.
 */
export function SarpanchBudgetDonutChart({
  percent,
  spentLabel,
  remainingLabel,
}: {
  percent: number;
  spentLabel: string;
  remainingLabel: string;
}) {
  const clamped = Math.max(0, Math.min(100, percent));
  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  const dashLength = (clamped / 100) * circumference;

  return (
    <Stack gap="4" alignItems="center" justifyContent="center" py="2">
      <Box position="relative" w="148px" h="148px" role="img" aria-label={`${clamped}%`}>
        <svg viewBox="0 0 130 130" width="148" height="148">
          <circle cx="65" cy="65" r={radius} fill="none" stroke="#FFD3A5" strokeWidth="16" />
          <circle
            cx="65"
            cy="65"
            r={radius}
            fill="none"
            stroke="#5288E8"
            strokeWidth="16"
            strokeDasharray={`${dashLength} ${circumference - dashLength}`}
            strokeDashoffset={circumference * 0.25}
            strokeLinecap="round"
          />
        </svg>
        <Flex position="absolute" inset="0" alignItems="center" justifyContent="center">
          <Text fontSize="1.5rem" fontWeight="700" color="#27364D">
            {clamped}%
          </Text>
        </Flex>
      </Box>

      <HStack gap="3" flexWrap="wrap" justifyContent="center">
        <Box
          px="3"
          py="1"
          borderRadius="full"
          bg="#E3EDFF"
          color="#2855AB"
          borderWidth="1px"
          borderColor="#CBD8EF"
          fontSize="0.8125rem"
          fontWeight="600"
        >
          {spentLabel}
        </Box>
        <Box
          px="3"
          py="1"
          borderRadius="full"
          bg="#FFF3E5"
          color="#92400E"
          borderWidth="1px"
          borderColor="#FFDCB8"
          fontSize="0.8125rem"
          fontWeight="600"
        >
          {remainingLabel}
        </Box>
      </HStack>
    </Stack>
  );
}

/**
 * Pastel Progress Bar matching PDF Pages 01, 07, 08, 09.
 * Fill: #5288E8 (or #FB923C if delayed), Track: #E8EFFF.
 */
export function SarpanchProgressBar({
  label,
  percent,
  delayed = false,
}: {
  label: string;
  percent: number;
  delayed?: boolean;
}) {
  const clamped = Math.max(0, Math.min(100, percent));

  return (
    <Stack gap="1.5">
      <Flex alignItems="center" justifyContent="space-between" gap="2">
        <Text fontSize="0.875rem" fontWeight="semibold" color="#27364D" lineHeight="1.45">
          {label}
        </Text>
        <Text fontSize="0.875rem" fontWeight="700" color={delayed ? '#C2410C' : '#2855AB'}>
          {clamped}%
        </Text>
      </Flex>
      <Box
        w="full"
        h="8px"
        borderRadius="full"
        bg="#E8EFFF"
        overflow="hidden"
        role="progressbar"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <Box
          h="full"
          w={`${clamped}%`}
          borderRadius="full"
          bg={delayed ? '#FB923C' : '#5288E8'}
          transition="width 220ms ease"
        />
      </Box>
    </Stack>
  );
}
