'use client';

import { Box, Flex, HStack, Skeleton, Stack, Text } from '@chakra-ui/react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { type GpdpIconKey } from '@/config/icon.config';
import { KPIIcon } from '@/components/common/KPIIcon';
import { JIVNARA_SHADOWS, KPI_CARD_STYLES, type KpiTone } from '@/theme';

export interface DashboardStatCardProps {
  title: string;
  value: string | number;
  tone?: KpiTone;
  iconKey?: GpdpIconKey;
  icon?: ReactNode;
  statusLabel?: string;
  href?: string;
  loading?: boolean;
}

/**
 * Standardized KPI Statistics Card matching Jivnara_UI_Guide.docx (Page 1 & Page 4):
 * - 140deg gradient fading light tint into #FFFFFF at 72%
 * - 18px radius, 1px solid #E6EDF4 border, subtle decorative corner arc
 * - Rounded pastel icon tile (48px) + metric title + 32px bold KPI value
 */
export function DashboardStatCard({
  title,
  value,
  tone = 'blue',
  iconKey = 'panchayat',
  icon,
  statusLabel,
  href,
  loading = false,
}: DashboardStatCardProps) {
  const style = KPI_CARD_STYLES[tone];

  if (loading) {
    return (
      <Box
        borderRadius="18px"
        borderWidth="1px"
        borderColor="#E6EDF4"
        bg="#FFFFFF"
        p={{ base: '14px', md: '20px' }}
        boxShadow={JIVNARA_SHADOWS.cardAndKpi}
        aria-busy="true"
      >
        <HStack gap="3.5" alignItems="center">
          <Skeleton w="48px" h="48px" borderRadius="14px" flexShrink={0} />
          <Stack gap="2" flex="1">
            <Skeleton height="14px" width="65%" />
            <Skeleton height="28px" width="45%" />
          </Stack>
        </HStack>
      </Box>
    );
  }

  const card = (
    <Box
      position="relative"
      overflow="hidden"
      borderRadius="18px"
      borderWidth="1px"
      borderColor="#E6EDF4"
      p={{ base: '14px', md: '20px' }}
      boxShadow={JIVNARA_SHADOWS.cardAndKpi}
      transition="transform 160ms ease, box-shadow 160ms ease, border-color 160ms ease"
      _hover={
        href
          ? {
              borderColor: '#075A95',
              boxShadow: JIVNARA_SHADOWS.menuAndHover,
              transform: 'translateY(-1px)',
            }
          : undefined
      }
      style={{
        backgroundImage: style.gradient,
      }}
      h="full"
    >
      {/* Decorative soft curved corner */}
      <Box
        position="absolute"
        top="-28px"
        insetInlineEnd="-28px"
        w="96px"
        h="96px"
        borderRadius="full"
        pointerEvents="none"
        aria-hidden="true"
        style={{ backgroundColor: style.accentCornerBg }}
      />

      <Flex position="relative" alignItems="center" gap={{ base: '3', md: '4' }}>
        {icon ? (
          <Flex
            w="48px"
            h="48px"
            borderRadius="14px"
            bg={style.tileBg}
            color={style.iconColor}
            alignItems="center"
            justifyContent="center"
            flexShrink={0}
            aria-hidden="true"
          >
            {icon}
          </Flex>
        ) : (
          <KPIIcon iconKey={iconKey} size={48} iconSize={24} />
        )}

        <Stack gap="0.5" minW="0" flex="1">
          <Text
            fontSize={{ base: '0.8125rem', md: '0.875rem' }}
            fontWeight="600"
            color="#566779"
            lineHeight="1.35"
          >
            {title}
          </Text>
          <Text
            fontSize={{ base: '1.625rem', md: '2rem' }}
            fontWeight="700"
            color="#191D20"
            lineHeight="1.2"
          >
            {value}
          </Text>
          {statusLabel ? (
            <HStack gap="1.5" mt="0.5">
              <Box w="6px" h="6px" borderRadius="full" bg={style.statusDotColor} />
              <Text fontSize="0.75rem" fontWeight="600" color={style.iconColor}>
                {statusLabel}
              </Text>
            </HStack>
          ) : null}
        </Stack>
      </Flex>
    </Box>
  );

  if (!href) {
    return card;
  }

  return (
    <Box asChild display="block" textDecoration="none" h="full">
      <Link href={href}>{card}</Link>
    </Box>
  );
}
