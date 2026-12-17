'use client';

import { Box, Flex, HStack, Stack, Text } from '@chakra-ui/react';
import Link from 'next/link';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Download,
  Info,
  RefreshCw,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { AppButton } from '@/components/ui/button';
import { ICON_STROKE_WIDTH } from '@/theme';
import type { AppLocale } from '@/types';
import type {
  PortalBadgeTone,
  PortalDonutSlice,
  PortalMonthlyPoint,
  PortalStatCardData,
} from '../types';

const BADGE_STYLES: Record<PortalBadgeTone, { bg: string; color: string; border: string }> = {
  pending: { bg: '#FEF3C7', color: '#92400E', border: '#FDE68A' },
  approved: { bg: '#E0E7FF', color: '#3730A3', border: '#C7D2FE' },
  inProgress: { bg: '#DBEAFE', color: '#1D4ED8', border: '#BFDBFE' },
  completed: { bg: '#EDE9FE', color: '#5B21B6', border: '#DDD6FE' },
  rejected: { bg: '#FEE2E2', color: '#B91C1C', border: '#FCA5A5' },
  returned: { bg: '#FFEDD5', color: '#9A3412', border: '#FED7AA' },
  info: { bg: '#E0F2FE', color: '#075985', border: '#BAE6FD' },
};

const STAT_TONES: Record<PortalStatCardData['tone'], { bg: string; color: string }> = {
  blue: { bg: '#E3EDFF', color: '#2855AB' },
  lavender: { bg: '#EDE0FF', color: '#5B21B6' },
  peach: { bg: '#FFE8D8', color: '#9A3412' },
  yellow: { bg: '#FEF3C7', color: '#92400E' },
  pink: { bg: '#FCE7F3', color: '#9D174D' },
};

function renderBadgeIcon(tone: PortalBadgeTone) {
  switch (tone) {
    case 'approved':
    case 'completed':
      return <CheckCircle2 size={13} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />;
    case 'pending':
      return <Clock size={13} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />;
    case 'inProgress':
      return <RefreshCw size={13} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />;
    case 'rejected':
      return <XCircle size={13} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />;
    case 'returned':
      return <RotateCcw size={13} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />;
    case 'info':
      return <Info size={13} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />;
  }
}

export function PortalStatusBadge({ tone, label }: { tone: PortalBadgeTone; label: string }) {
  const style = BADGE_STYLES[tone];
  return (
    <HStack
      as="span"
      display="inline-flex"
      gap="1"
      px="2.5"
      py="0.5"
      borderRadius="full"
      bg={style.bg}
      color={style.color}
      borderWidth="1px"
      borderColor={style.border}
      fontSize="0.75rem"
      fontWeight="semibold"
      lineHeight="1.45"
      whiteSpace="nowrap"
      flexShrink={0}
    >
      {renderBadgeIcon(tone)}
      <span>{label}</span>
    </HStack>
  );
}

export function PortalStatCard({
  label,
  value,
  icon,
  tone,
  href,
}: {
  label: string;
  value: string | number;
  icon: ReactNode;
  tone: PortalStatCardData['tone'];
  href?: string;
}) {
  const colors = STAT_TONES[tone];
  const cardBody = (
    <Box
      bg="#FFFFFF"
      borderWidth="1px"
      borderColor="#E4EAF5"
      borderRadius="14px"
      boxShadow="0 2px 8px rgba(71, 102, 158, 0.05)"
      p={{ base: '4', md: '5' }}
      h="full"
      display="flex"
      flexDirection="column"
      justifyContent="space-between"
      transition="box-shadow 180ms ease, border-color 180ms ease"
      _hover={{
        borderColor: href ? '#9BB8F0' : '#BFD3F8',
        boxShadow: '0 6px 20px rgba(71, 102, 158, 0.10)',
      }}
    >
      <Flex alignItems="flex-start" justifyContent="space-between" gap="3">
        <Stack gap="1.5" minW="0">
          <Text fontSize="0.875rem" fontWeight="500" color="#475569" lineHeight="1.5">
            {label}
          </Text>
          <Text fontSize={{ base: '1.375rem', md: '1.75rem' }} fontWeight="700" color="#27364D" lineHeight="1.3">
            {value}
          </Text>
        </Stack>
        <Flex
          w="40px"
          h="40px"
          borderRadius="10px"
          bg={colors.bg}
          color={colors.color}
          alignItems="center"
          justifyContent="center"
          flexShrink={0}
          aria-hidden="true"
        >
          {icon}
        </Flex>
      </Flex>
    </Box>
  );

  if (href) {
    return (
      <Box asChild display="block" textDecoration="none" borderRadius="14px" h="full">
        <Link href={href}>{cardBody}</Link>
      </Box>
    );
  }

  return cardBody;
}

export function PortalSectionCard({
  title,
  subtitle,
  action,
  children,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <Box
      bg="#FFFFFF"
      borderWidth="1px"
      borderColor="#E4EAF5"
      borderRadius="14px"
      boxShadow="0 2px 8px rgba(71, 102, 158, 0.05)"
      p={{ base: '4', md: '5' }}
    >
      <Flex
        alignItems={{ base: 'flex-start', sm: 'center' }}
        justifyContent="space-between"
        gap="3"
        flexWrap="wrap"
        mb="4"
      >
        <Stack gap="0.5" minW="0">
          <Text fontSize="1.0625rem" fontWeight="700" color="#27364D" lineHeight="1.45">
            {title}
          </Text>
          {subtitle ? (
            <Text fontSize="0.8125rem" color="#58677D" lineHeight="1.5">
              {subtitle}
            </Text>
          ) : null}
        </Stack>
        {action}
      </Flex>
      {children}
    </Box>
  );
}

export function PortalAlertStrip({
  tone,
  children,
}: {
  tone: 'warning' | 'danger' | 'info';
  children: ReactNode;
}) {
  const palette =
    tone === 'danger'
      ? { bg: '#FEE2E2', border: '#FCA5A5', color: '#B91C1C' }
      : tone === 'warning'
        ? { bg: '#FFF3E5', border: '#FFDCB8', color: '#92400E' }
        : { bg: '#EAF1FF', border: '#CBD8EF', color: '#2855AB' };

  return (
    <HStack
      bg={palette.bg}
      color={palette.color}
      borderWidth="1px"
      borderColor={palette.border}
      borderRadius="12px"
      px="4"
      py="3"
      gap="2.5"
      alignItems="flex-start"
    >
      {tone === 'info' ? (
        <Info size={17} strokeWidth={ICON_STROKE_WIDTH} style={{ flexShrink: 0, marginTop: '2px' }} />
      ) : (
        <AlertTriangle size={17} strokeWidth={ICON_STROKE_WIDTH} style={{ flexShrink: 0, marginTop: '2px' }} />
      )}
      <Text fontSize="0.875rem" fontWeight="medium" lineHeight="1.5">
        {children}
      </Text>
    </HStack>
  );
}

export function PortalBarChart({
  points,
  locale,
  legendPrimary,
  legendSecondary,
}: {
  points: PortalMonthlyPoint[];
  locale: AppLocale;
  legendPrimary: string;
  legendSecondary: string;
}) {
  const maxVal = Math.max(...points.map((p) => Math.max(p.primaryValue, p.secondaryValue)), 10);

  return (
    <Box w="full" minW="0" pt="1">
      <Flex
        alignItems="flex-end"
        justifyContent="space-between"
        gap={{ base: '2', md: '3' }}
        h={{ base: '160px', md: '184px' }}
        px={{ base: '1', md: '3' }}
        pb="2"
        borderBottomWidth="1px"
        borderColor="#E4EAF5"
        role="img"
        aria-label={legendPrimary}
      >
        {points.map((point) => {
          const h1 = Math.max(Math.round((point.primaryValue / maxVal) * 100), 14);
          const h2 = Math.max(Math.round((point.secondaryValue / maxVal) * 100), 10);
          return (
            <Flex
              key={point.key}
              direction="column"
              alignItems="center"
              justifyContent="flex-end"
              flex="1"
              minW="0"
              h="full"
              gap="1"
            >
              <Text fontSize="0.72rem" fontWeight="700" color="#27364D">
                {point.primaryValue}
              </Text>
              <HStack alignItems="flex-end" gap="1" w="full" justifyContent="center" h="full">
                <Box
                  w={{ base: '12px', md: '18px' }}
                  h={`${h1}%`}
                  borderTopRadius="6px"
                  bg="#5288E8"
                  title={`${point.label[locale]}: ${point.primaryValue}`}
                />
                <Box
                  w={{ base: '12px', md: '18px' }}
                  h={`${h2}%`}
                  borderTopRadius="6px"
                  bg="#C4B5FD"
                  title={`${point.label[locale]}: ${point.secondaryValue}`}
                />
              </HStack>
            </Flex>
          );
        })}
      </Flex>

      <Flex justifyContent="space-between" gap={{ base: '2', md: '3' }} px={{ base: '1', md: '3' }} pt="2">
        {points.map((point) => (
          <Text
            key={`${point.key}-lbl`}
            flex="1"
            minW="0"
            textAlign="center"
            fontSize="0.75rem"
            fontWeight="500"
            color="#58677D"
          >
            {point.label[locale]}
          </Text>
        ))}
      </Flex>

      <HStack justifyContent="center" gap="4" pt="3" flexWrap="wrap">
        <HStack gap="1.5">
          <Box w="10px" h="10px" borderRadius="3px" bg="#5288E8" />
          <Text fontSize="0.75rem" fontWeight="600" color="#475569">
            {legendPrimary}
          </Text>
        </HStack>
        <HStack gap="1.5">
          <Box w="10px" h="10px" borderRadius="3px" bg="#C4B5FD" />
          <Text fontSize="0.75rem" fontWeight="600" color="#475569">
            {legendSecondary}
          </Text>
        </HStack>
      </HStack>
    </Box>
  );
}

export function PortalDonutChart({
  slices,
  locale,
  centerLabel,
}: {
  slices: PortalDonutSlice[];
  locale: AppLocale;
  centerLabel: string;
}) {
  const total = slices.reduce((sum, s) => sum + s.value, 0) || 1;
  const segments = slices.reduce<Array<{ gradientStop: string; accAfter: number }>>(
    (acc, slice) => {
      const prev = acc[acc.length - 1]?.accAfter ?? 0;
      const pct = Math.round((slice.value / total) * 100);
      const next = Math.min(100, prev + pct);
      acc.push({ gradientStop: `${slice.color} ${prev}% ${next}%`, accAfter: next });
      return acc;
    },
    [],
  );

  return (
    <Flex direction={{ base: 'column', sm: 'row' }} alignItems="center" gap="5">
      <Flex
        position="relative"
        w="136px"
        h="136px"
        borderRadius="full"
        alignItems="center"
        justifyContent="center"
        flexShrink={0}
        style={{ background: `conic-gradient(${segments.map((s) => s.gradientStop).join(', ')})` }}
        role="img"
        aria-label={centerLabel}
      >
        <Flex
          w="88px"
          h="88px"
          borderRadius="full"
          bg="#FFFFFF"
          direction="column"
          alignItems="center"
          justifyContent="center"
          boxShadow="inset 0 1px 4px rgba(39, 54, 77, 0.08)"
        >
          <Text fontSize="1.125rem" fontWeight="700" color="#27364D" lineHeight="1.2">
            {total}
          </Text>
          <Text fontSize="0.72rem" color="#58677D" lineHeight="1.3">
            {centerLabel}
          </Text>
        </Flex>
      </Flex>

      <Stack gap="2.5" flex="1" w="full" minW="0">
        {slices.map((slice) => (
          <Flex key={slice.id} alignItems="center" justifyContent="space-between" gap="3">
            <HStack gap="2" minW="0">
              <Box w="10px" h="10px" borderRadius="full" bg={slice.color} flexShrink={0} />
              <Text fontSize="0.875rem" color="#334155" fontWeight="500">
                {slice.label[locale]}
              </Text>
            </HStack>
            <Text fontSize="0.875rem" color="#27364D" fontWeight="700">
              {slice.value}
            </Text>
          </Flex>
        ))}
      </Stack>
    </Flex>
  );
}

export function exportPortalCsv(filename: string, headers: string[], rows: Array<Array<string | number>>) {
  const escape = (val: string | number) => `"${String(val).replaceAll('"', '""')}"`;
  const csv = [headers.map(escape).join(','), ...rows.map((r) => r.map(escape).join(','))].join('\n');
  const blob = new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function CsvExportButton({
  label,
  onExport,
}: {
  label: string;
  onExport: () => void;
}) {
  return (
    <AppButton size="sm" variant="outline" onClick={onExport}>
      <Download size={15} strokeWidth={ICON_STROKE_WIDTH} />
      {label}
    </AppButton>
  );
}
