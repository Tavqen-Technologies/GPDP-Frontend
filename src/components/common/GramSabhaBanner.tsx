import { Box, Flex, HStack, Stack, Text } from '@chakra-ui/react';
import { LuCalendarDays, LuMapPin } from 'react-icons/lu';
import { AppLinkButton } from '@/components/ui/button';
import { ICON_STROKE_WIDTH, JIVNARA_SHADOWS } from '@/theme';

export interface GramSabhaBannerProps {
  title: string;
  subtitle?: string;
  dateTimeText: string;
  locationText: string;
  ctaLabel: string;
  ctaHref: string;
  eyebrow?: string;
}

/**
 * Deep Navy (#0F3D6E) Gram Sabha & Important Announcement Banner matching Page 1 of Jivnara_UI_Guide.docx,
 * featuring white typography, date/time & location rows, crisp action button, and Panchayat Bhawan line illustration.
 */
export function GramSabhaBanner({
  title,
  subtitle,
  dateTimeText,
  locationText,
  ctaLabel,
  ctaHref,
  eyebrow,
}: GramSabhaBannerProps) {
  return (
    <Box
      position="relative"
      overflow="hidden"
      borderRadius="18px"
      bg="#0F3D6E"
      color="#FFFFFF"
      p={{ base: '5', md: '6' }}
      boxShadow={JIVNARA_SHADOWS.cardAndKpi}
      h="full"
      display="flex"
      flexDirection="column"
      justifyContent="space-between"
    >
      {/* Subtle Panchayat Bhawan line illustration on bottom-right */}
      <Box
        position="absolute"
        right="-6px"
        bottom="-4px"
        w={{ base: '190px', md: '230px' }}
        opacity={0.34}
        pointerEvents="none"
        aria-hidden="true"
      >
        <svg viewBox="0 0 240 130" fill="none" xmlns="http://www.w3.org/2000/svg">
          {/* Trees */}
          <circle cx="32" cy="82" r="14" stroke="#EBF2F9" strokeWidth="1.6" />
          <line x1="32" y1="96" x2="32" y2="120" stroke="#EBF2F9" strokeWidth="1.6" />
          <circle cx="204" cy="70" r="22" stroke="#EBF2F9" strokeWidth="1.6" />
          <circle cx="220" cy="82" r="14" stroke="#EBF2F9" strokeWidth="1.6" />
          <line x1="204" y1="92" x2="204" y2="120" stroke="#EBF2F9" strokeWidth="1.6" />
          {/* Panchayat Bhawan Building */}
          <rect x="64" y="56" width="112" height="64" rx="2" stroke="#FFFFFF" strokeWidth="1.6" />
          <path d="M56 56L120 26L184 56H56Z" stroke="#FFFFFF" strokeWidth="1.6" />
          <rect x="86" y="42" width="68" height="12" rx="2" stroke="#FF7A00" strokeWidth="1.4" />
          <rect x="108" y="84" width="24" height="36" stroke="#FFFFFF" strokeWidth="1.6" />
          <rect x="76" y="72" width="18" height="18" rx="1" stroke="#EBF2F9" strokeWidth="1.4" />
          <rect x="146" y="72" width="18" height="18" rx="1" stroke="#EBF2F9" strokeWidth="1.4" />
          {/* Ground line */}
          <line x1="8" y1="120" x2="232" y2="120" stroke="#EBF2F9" strokeWidth="1.5" />
        </svg>
      </Box>

      <Stack gap="4" position="relative" zIndex={1} maxW={{ base: 'full', sm: '78%' }}>
        {eyebrow ? (
          <Text
            fontSize="0.75rem"
            fontWeight="700"
            letterSpacing="0.04em"
            color="#FFD9B3"
            textTransform="uppercase"
          >
            {eyebrow}
          </Text>
        ) : null}

        <Stack gap="1.5">
          <Text
            as="h3"
            fontSize={{ base: '1.25rem', md: '1.5rem' }}
            fontWeight="700"
            color="#FFFFFF"
            lineHeight="1.35"
          >
            {title}
          </Text>
          {subtitle ? (
            <Text fontSize="0.9375rem" color="#EBF2F9" lineHeight="1.5">
              {subtitle}
            </Text>
          ) : null}
        </Stack>

        <Stack gap="2">
          <HStack gap="2.5" alignItems="center">
            <LuCalendarDays size={18} strokeWidth={ICON_STROKE_WIDTH} color="#CFE2F5" aria-hidden="true" />
            <Text fontSize="0.9375rem" fontWeight="600" color="#FFFFFF">
              {dateTimeText}
            </Text>
          </HStack>
          <HStack gap="2.5" alignItems="center">
            <LuMapPin size={18} strokeWidth={ICON_STROKE_WIDTH} color="#CFE2F5" aria-hidden="true" />
            <Text fontSize="0.9375rem" fontWeight="500" color="#EBF2F9">
              {locationText}
            </Text>
          </HStack>
        </Stack>
      </Stack>

      <Flex pt="5" position="relative" zIndex={1}>
        <AppLinkButton
          href={ctaHref}
          size="sm"
          variant="outline"
          style={{
            backgroundColor: 'rgba(255, 255, 255, 0.12)',
            borderColor: 'rgba(223, 232, 255, 0.45)',
            color: '#FFFFFF',
          }}
        >
          {ctaLabel}
        </AppLinkButton>
      </Flex>
    </Box>
  );
}
