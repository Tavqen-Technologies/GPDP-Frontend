import { Box, Flex, HStack, Stack, Text } from '@chakra-ui/react';
import { Link } from 'react-router-dom';
import { LuTriangleAlert, LuCircleCheck, LuClock, LuInfo, LuRefreshCw, LuRotateCcw, LuCircleX } from 'react-icons/lu';
import type { ReactNode } from 'react';
import { ICON_STROKE_WIDTH, JIVNARA_SHADOWS, KPI_CARD_STYLES, type KpiTone } from '@/theme';

export type SarpanchBadgeTone =
  'pending' | 'approved' | 'inProgress' | 'completed' | 'rejected' | 'returned' | 'info';

const BADGE_STYLES: Record<SarpanchBadgeTone, { bg: string; color: string; border: string }> = {
  pending: { bg: '#FFF5EB', color: '#E65100', border: '#F5C496' },
  approved: { bg: '#ECF7EA', color: '#138808', border: '#B5DFB1' },
  inProgress: { bg: '#EBF2F9', color: '#0F3D6E', border: '#BDD0E4' },
  completed: { bg: '#ECF7EA', color: '#138808', border: '#B5DFB1' },
  rejected: { bg: '#FEE2E2', color: '#B91C1C', border: '#FCA5A5' },
  returned: { bg: '#FFF2E6', color: '#E65100', border: '#F5C496' },
  info: { bg: '#EBF2F9', color: '#0F3D6E', border: '#DCE5EE' },
};

function renderBadgeIcon(tone: SarpanchBadgeTone) {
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

export function SarpanchStatusBadge({ tone, label }: { tone: SarpanchBadgeTone; label: string }) {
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

export function SarpanchStatCard({
  label,
  value,
  icon,
  iconBg,
  iconColor,
  tone = 'blue',
  href,
}: {
  label: string;
  value: string | number;
  icon: ReactNode;
  iconBg?: string;
  iconColor?: string;
  tone?: KpiTone;
  href?: string;
}) {
  const kpiStyle = KPI_CARD_STYLES[tone];
  const cardBody = (
    <Box
      position="relative"
      overflow="hidden"
      bg="#FFFFFF"
      borderWidth="1px"
      borderColor="#E7EDF3"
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
        borderColor: href ? '#0F3D6E' : '#DCE5EE',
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
          bg={iconBg ?? kpiStyle.tileBg}
          color={iconColor ?? kpiStyle.iconColor}
          alignItems="center"
          justifyContent="center"
          flexShrink={0}
          aria-hidden="true"
        >
          {icon}
        </Flex>
        <Stack gap="0.5" minW="0">
          <Text fontSize="0.875rem" fontWeight="600" color="#64748B" lineHeight="1.35">
            {label}
          </Text>
          <Text
            fontSize={{ base: '1.625rem', md: '2rem' }}
            fontWeight="700"
            color="#111827"
            lineHeight="1.2"
          >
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

export function SarpanchAlertStrip({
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
        : { bg: '#EBF2F9', border: '#B4D9F7', color: '#0F3D6E' };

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
        <LuInfo
          size={17}
          strokeWidth={ICON_STROKE_WIDTH}
          style={{ flexShrink: 0, marginTop: '2px' }}
        />
      ) : (
        <LuTriangleAlert
          size={17}
          strokeWidth={ICON_STROKE_WIDTH}
          style={{ flexShrink: 0, marginTop: '2px' }}
        />
      )}
      <Text fontSize="0.875rem" fontWeight="medium" lineHeight="1.5">
        {children}
      </Text>
    </HStack>
  );
}

/**
 * Pastel recolored village governance SVG illustration for the Sarpanch Welcome Banner
 * matching PDF Page 01 composition strictly in Soft Blue, Lavender, Peach, Soft Orange & White.
 */
export function SarpanchVillageIllustration() {
  return (
    <Box
      w={{ base: '160px', md: '210px' }}
      h="auto"
      flexShrink={0}
      aria-hidden="true"
      display={{ base: 'none', sm: 'block' }}
    >
      <svg viewBox="0 0 240 130" width="100%" height="100%" fill="none">
        {/* Soft Sun / Halo */}
        <circle cx="182" cy="36" r="18" fill="#FFF2E6" />
        <circle cx="182" cy="36" r="11" fill="#FF7A00" />
        {/* Soft Cloud Shapes */}
        <rect x="26" y="22" width="54" height="16" rx="8" fill="#FFFFFF" fillOpacity="0.85" />
        <rect x="115" y="18" width="42" height="12" rx="6" fill="#FFFFFF" fillOpacity="0.75" />
        {/* Hills / Horizon */}
        <path
          d="M8 112C35 90 78 92 115 108C152 90 198 88 232 112"
          stroke="#138808"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        {/* Trees */}
        <circle cx="38" cy="82" r="14" fill="#ECF7EA" stroke="#138808" strokeWidth="2" />
        <line x1="38" y1="90" x2="38" y2="112" stroke="#138808" strokeWidth="2" />
        <circle cx="204" cy="86" r="12" fill="#ECF7EA" stroke="#138808" strokeWidth="2" />
        <line x1="204" y1="92" x2="204" y2="112" stroke="#138808" strokeWidth="2" />
        {/* Panchayat Bhavan Main Structure */}
        <rect
          x="74"
          y="58"
          width="92"
          height="54"
          rx="6"
          fill="#FFFFFF"
          stroke="#0F3D6E"
          strokeWidth="2"
        />
        {/* Roof & Pediment */}
        <path
          d="M66 58L120 34L174 58H66Z"
          fill="#EBF2F9"
          stroke="#0F3D6E"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        {/* Arch / Pillars */}
        <rect
          x="88"
          y="74"
          width="12"
          height="22"
          rx="3"
          fill="#EBF2F9"
          stroke="#0F3D6E"
          strokeWidth="1.5"
        />
        <rect
          x="140"
          y="74"
          width="12"
          height="22"
          rx="3"
          fill="#FFF5EB"
          stroke="#E65100"
          strokeWidth="1.5"
        />
        <path
          d="M110 112V80C110 74.477 114.477 70 120 70C125.523 70 130 74.477 130 80V112"
          fill="#FFD8BE"
          stroke="#3768C9"
          strokeWidth="2"
        />
        {/* Ground line */}
        <line
          x1="12"
          y1="112"
          x2="228"
          y2="112"
          stroke="#5288E8"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    </Box>
  );
}
