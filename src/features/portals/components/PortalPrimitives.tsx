import { Box, Flex, HStack, Stack, Text } from '@chakra-ui/react';
import { Link } from 'react-router-dom';
import { LuTriangleAlert, LuCircleCheck, LuClock, LuDownload, LuInfo, LuRefreshCw, LuRotateCcw, LuCircleX } from 'react-icons/lu';
import type { ReactNode } from 'react';
import { AppButton } from '@/components/ui/button';
import { ICON_STROKE_WIDTH, JIVNARA_SHADOWS, KPI_CARD_STYLES, type KpiTone } from '@/theme';
import type { AppLocale } from '@/types';
import type {
  PortalBadgeTone,
  PortalDonutSlice,
  PortalMonthlyPoint,
  PortalStatCardData,
} from '../types';

const BADGE_STYLES: Record<PortalBadgeTone, { bg: string; color: string; border: string }> = {
  pending: { bg: '#FFF1DE', color: '#924400', border: '#F5C98E' },
  approved: { bg: '#E4F6EB', color: '#19663D', border: '#A7DFBE' },
  inProgress: { bg: '#E4F3FF', color: '#075A95', border: '#B4D9F7' },
  completed: { bg: '#E4F6EB', color: '#19663D', border: '#A7DFBE' },
  rejected: { bg: '#FFE8EE', color: '#AE1633', border: '#F5B5C2' },
  returned: { bg: '#FFEDD5', color: '#C2410C', border: '#FED7AA' },
  info: { bg: '#F1E8FF', color: '#6838A2', border: '#DDD6FE' },
};

const TONE_TO_KPI: Record<PortalStatCardData['tone'], KpiTone> = {
  blue: 'blue',
  lavender: 'purple',
  peach: 'amber',
  yellow: 'red',
  pink: 'green',
};

function renderBadgeIcon(tone: PortalBadgeTone) {
  switch (tone) {
    case 'approved':
    case 'completed':
      return <LuCircleCheck size={13} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />;
    case 'pending':
      return <LuClock size={13} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />;
    case 'inProgress':
      return <LuRefreshCw size={13} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />;
    case 'rejected':
      return <LuCircleX size={13} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />;
    case 'returned':
      return <LuRotateCcw size={13} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />;
    case 'info':
      return <LuInfo size={13} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />;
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
  const kpiStyle = KPI_CARD_STYLES[TONE_TO_KPI[tone] ?? 'blue'];
  const cardBody = (
    <Box
      position="relative"
      overflow="hidden"
      bg="#FFFFFF"
      borderWidth="1px"
      borderColor="#E6EDF4"
      borderRadius="18px"
      boxShadow={JIVNARA_SHADOWS.cardAndKpi}
      p={{ base: '14px', md: '20px' }}
      h="full"
      display="flex"
      flexDirection="column"
      justifyContent="space-between"
      transition="box-shadow 180ms ease, border-color 180ms ease"
      style={{ backgroundImage: kpiStyle.gradient }}
      _hover={{
        borderColor: href ? '#075A95' : '#D7E1EB',
        boxShadow: JIVNARA_SHADOWS.menuAndHover,
      }}
    >
      <Box
        position="absolute"
        top="-24px"
        insetInlineEnd="-24px"
        w="84px"
        h="84px"
        borderRadius="full"
        pointerEvents="none"
        aria-hidden="true"
        style={{ backgroundColor: kpiStyle.accentCornerBg }}
      />
      <Flex position="relative" alignItems="center" gap={{ base: '3', md: '3.5' }}>
        <Flex
          w="48px"
          h="48px"
          borderRadius="14px"
          bg={kpiStyle.tileBg}
          color={kpiStyle.iconColor}
          alignItems="center"
          justifyContent="center"
          flexShrink={0}
          aria-hidden="true"
        >
          {icon}
        </Flex>
        <Stack gap="0.5" minW="0">
          <Text fontSize="0.875rem" fontWeight="600" color="#566779" lineHeight="1.35">
            {label}
          </Text>
          <Text fontSize={{ base: '1.625rem', md: '2rem' }} fontWeight="700" color="#191D20" lineHeight="1.2">
            {value}
          </Text>
        </Stack>
      </Flex>
    </Box>
  );

  if (href) {
    return (
      <Box asChild display="block" textDecoration="none" borderRadius="18px" h="full">
        <Link to={href}>{cardBody}</Link>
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
      borderColor="#E6EDF4"
      borderRadius="18px"
      boxShadow={JIVNARA_SHADOWS.cardAndKpi}
      p={{ base: '14px', md: '20px' }}
    >
      <Flex
        alignItems={{ base: 'flex-start', sm: 'center' }}
        justifyContent="space-between"
        gap="3"
        flexWrap="wrap"
        mb="4"
      >
        <Stack gap="0.5" minW="0">
          <Text fontSize="1.25rem" fontWeight="700" color="#191D20" lineHeight="1.35">
            {title}
          </Text>
          {subtitle ? (
            <Text fontSize="0.875rem" color="#566779" lineHeight="1.55">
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
      ? { bg: '#FFE8EE', border: '#F5B5C2', color: '#AE1633' }
      : tone === 'warning'
        ? { bg: '#FFF1DE', border: '#F5C98E', color: '#924400' }
        : { bg: '#E4F3FF', border: '#B4D9F7', color: '#075A95' };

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
        <LuInfo size={17} strokeWidth={ICON_STROKE_WIDTH} style={{ flexShrink: 0, marginTop: '2px' }} />
      ) : (
        <LuTriangleAlert size={17} strokeWidth={ICON_STROKE_WIDTH} style={{ flexShrink: 0, marginTop: '2px' }} />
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
                  bg="#075A95"
                  title={`${point.label[locale]}: ${point.primaryValue}`}
                />
                <Box
                  w={{ base: '12px', md: '18px' }}
                  h={`${h2}%`}
                  borderTopRadius="6px"
                  bg="#ACABF9"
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
          <Box w="10px" h="10px" borderRadius="3px" bg="#075A95" />
          <Text fontSize="0.75rem" fontWeight="600" color="#344553">
            {legendPrimary}
          </Text>
        </HStack>
        <HStack gap="1.5">
          <Box w="10px" h="10px" borderRadius="3px" bg="#ACABF9" />
          <Text fontSize="0.75rem" fontWeight="600" color="#344553">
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
      <LuDownload size={15} strokeWidth={ICON_STROKE_WIDTH} />
      {label}
    </AppButton>
  );
}
