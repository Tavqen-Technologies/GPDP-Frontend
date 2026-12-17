'use client';

import { Box, Flex, HStack, Stack, Text } from '@chakra-ui/react';
import Link from 'next/link';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Info,
  RefreshCw,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { ICON_STROKE_WIDTH } from '@/theme';

export type SarpanchBadgeTone =
  'pending' | 'approved' | 'inProgress' | 'completed' | 'rejected' | 'returned' | 'info';

const BADGE_STYLES: Record<SarpanchBadgeTone, { bg: string; color: string; border: string }> = {
  pending: { bg: '#FEF3C7', color: '#92400E', border: '#FDE68A' },
  approved: { bg: '#E0E7FF', color: '#3730A3', border: '#C7D2FE' },
  inProgress: { bg: '#DBEAFE', color: '#1D4ED8', border: '#BFDBFE' },
  completed: { bg: '#EDE9FE', color: '#5B21B6', border: '#DDD6FE' },
  rejected: { bg: '#FEE2E2', color: '#B91C1C', border: '#FCA5A5' },
  returned: { bg: '#FFEDD5', color: '#9A3412', border: '#FED7AA' },
  info: { bg: '#E0F2FE', color: '#075985', border: '#BAE6FD' },
};

function renderBadgeIcon(tone: SarpanchBadgeTone) {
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
  href,
}: {
  label: string;
  value: string | number;
  icon: ReactNode;
  iconBg: string;
  iconColor: string;
  href?: string;
}) {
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
          <Text
            fontSize={{ base: '1.375rem', md: '1.75rem' }}
            fontWeight="700"
            color="#27364D"
            lineHeight="1.3"
          >
            {value}
          </Text>
        </Stack>
        <Flex
          w="40px"
          h="40px"
          borderRadius="10px"
          bg={iconBg}
          color={iconColor}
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

export function SarpanchAlertStrip({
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
        <Info
          size={17}
          strokeWidth={ICON_STROKE_WIDTH}
          style={{ flexShrink: 0, marginTop: '2px' }}
        />
      ) : (
        <AlertTriangle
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
        <circle cx="182" cy="36" r="18" fill="#FFD8BE" />
        <circle cx="182" cy="36" r="11" fill="#FFAB76" />
        {/* Soft Cloud Shapes */}
        <rect x="26" y="22" width="54" height="16" rx="8" fill="#FFFFFF" fillOpacity="0.8" />
        <rect x="115" y="18" width="42" height="12" rx="6" fill="#FFFFFF" fillOpacity="0.7" />
        {/* Hills / Horizon */}
        <path
          d="M8 112C35 90 78 92 115 108C152 90 198 88 232 112"
          stroke="#C4B5FD"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        {/* Trees */}
        <circle cx="38" cy="82" r="14" fill="#EDE0FF" stroke="#5288E8" strokeWidth="2" />
        <line x1="38" y1="90" x2="38" y2="112" stroke="#5288E8" strokeWidth="2" />
        <circle cx="204" cy="86" r="12" fill="#CDEFFF" stroke="#5288E8" strokeWidth="2" />
        <line x1="204" y1="92" x2="204" y2="112" stroke="#5288E8" strokeWidth="2" />
        {/* Panchayat Bhavan Main Structure */}
        <rect
          x="74"
          y="58"
          width="92"
          height="54"
          rx="6"
          fill="#FFFFFF"
          stroke="#3768C9"
          strokeWidth="2"
        />
        {/* Roof & Pediment */}
        <path
          d="M66 58L120 34L174 58H66Z"
          fill="#E3EDFF"
          stroke="#3768C9"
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
          fill="#CDEFFF"
          stroke="#5288E8"
          strokeWidth="1.5"
        />
        <rect
          x="140"
          y="74"
          width="12"
          height="22"
          rx="3"
          fill="#EDE0FF"
          stroke="#5288E8"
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
