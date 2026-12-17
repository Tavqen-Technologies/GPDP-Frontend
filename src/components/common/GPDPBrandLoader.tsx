'use client';

import { Box, Flex, HStack, Stack, Text } from '@chakra-ui/react';
import { Landmark } from 'lucide-react';
import { useLocale } from 'next-intl';
import { ICON_STROKE_WIDTH } from '@/theme';

export interface GPDPBrandLoaderProps {
  label?: string;
  sublabel?: string;
  fullScreen?: boolean;
  localeOverride?: 'hi' | 'en';
}

/**
 * Custom branded full-screen & initialization loader reusing the original GPDP Landmark mark,
 * dual counter-rotating pastel rings (#5288E8, #A78BFA, #FFB87A), and gentle upright breathing pulse.
 */
export function GPDPBrandLoader({
  label,
  sublabel,
  fullScreen = true,
  localeOverride,
}: GPDPBrandLoaderProps) {
  let activeLocale: 'hi' | 'en' = localeOverride ?? 'hi';
  try {
    const intlLocale = useLocale();
    if (!localeOverride && (intlLocale === 'en' || intlLocale === 'hi')) {
      activeLocale = intlLocale;
    }
  } catch {
    // Fallback cleanly to Hindi default outside provider boundaries
  }

  const titleText =
    label ??
    (activeLocale === 'hi'
      ? 'ग्राम पंचायत डिजिटल प्लेटफ़ॉर्म'
      : 'Gram Panchayat Digital Platform');
  const statusText =
    sublabel ?? (activeLocale === 'hi' ? 'लोड हो रहा है...' : 'Loading...');

  return (
    <Flex
      role="status"
      aria-live="polite"
      aria-busy="true"
      aria-label={`${titleText} — ${statusText}`}
      minH={fullScreen ? '100dvh' : '62vh'}
      w="full"
      alignItems="center"
      justifyContent="center"
      px="4"
      py="8"
      position={fullScreen ? 'fixed' : 'relative'}
      inset={fullScreen ? '0' : undefined}
      zIndex={fullScreen ? 'overlay' : 'auto'}
      style={{
        background: 'linear-gradient(135deg, #F8FBFF 0%, #EEF3FF 45%, #F5F0FF 100%)',
        transition: 'opacity 220ms ease',
      }}
    >
      <Stack alignItems="center" gap="5" textAlign="center" maxW="360px">
        {/* Dual Animated Rings + Upright Breathing Logo Container */}
        <Flex
          position="relative"
          w={{ base: '104px', md: '128px' }}
          h={{ base: '104px', md: '128px' }}
          alignItems="center"
          justifyContent="center"
          flexShrink={0}
        >
          {/* Outer Secondary Ring (Reverse Rotation) */}
          <Box
            className="gpdp-loader-spin-ccw"
            position="absolute"
            inset="0"
            borderRadius="full"
            borderWidth="3px"
            borderColor="#DFE8FA"
            borderTopColor="#A78BFA"
            borderRightColor="#FFB87A"
            style={{
              animation: 'gpdpSpinCcw 2.6s linear infinite',
              willChange: 'transform',
            }}
            aria-hidden="true"
          />

          {/* Inner Primary Ring (Clockwise Rotation) */}
          <Box
            className="gpdp-loader-spin-cw"
            position="absolute"
            w={{ base: '88px', md: '108px' }}
            h={{ base: '88px', md: '108px' }}
            borderRadius="full"
            borderWidth="3.5px"
            borderColor="#DFE8FA"
            borderTopColor="#5288E8"
            borderLeftColor="#5288E8"
            style={{
              animation: 'gpdpSpinCw 1.45s cubic-bezier(0.55, 0.25, 0.45, 0.75) infinite',
              willChange: 'transform',
            }}
            aria-hidden="true"
          />

          {/* Central Upright GPDP Original Logo Container */}
          <Flex
            className="gpdp-loader-breathe"
            w={{ base: '56px', md: '72px' }}
            h={{ base: '56px', md: '72px' }}
            borderRadius="full"
            bg="#FFFFFF"
            borderWidth="1px"
            borderColor="#E4EAF5"
            boxShadow="0 4px 16px rgba(82, 136, 232, 0.14)"
            color="#3768C9"
            alignItems="center"
            justifyContent="center"
            style={{
              animation: 'gpdpLogoBreathe 2.1s ease-in-out infinite',
              willChange: 'transform',
            }}
          >
            <Box display={{ base: 'none', md: 'inline-flex' }}>
              <Landmark size={34} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
            </Box>
            <Box display={{ base: 'inline-flex', md: 'none' }}>
              <Landmark size={26} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
            </Box>
          </Flex>
        </Flex>

        {/* Bilingual Title + Status + Animated Dots */}
        <Stack gap="1.5" alignItems="center">
          <Text
            fontSize={{ base: '1.0625rem', md: '1.25rem' }}
            fontWeight="700"
            color="#27364D"
            lineHeight="1.45"
          >
            {titleText}
          </Text>
          <HStack gap="2" alignItems="center" justifyContent="center">
            <Text fontSize="0.875rem" fontWeight="600" color="#64748B">
              {statusText}
            </Text>
            <HStack gap="1" aria-hidden="true">
              <Box
                className="gpdp-loader-dot"
                w="6px"
                h="6px"
                borderRadius="full"
                bg="#5288E8"
                style={{ animation: 'gpdpDotBounce 1.2s ease-in-out 0s infinite' }}
              />
              <Box
                className="gpdp-loader-dot"
                w="6px"
                h="6px"
                borderRadius="full"
                bg="#A78BFA"
                style={{ animation: 'gpdpDotBounce 1.2s ease-in-out 0.2s infinite' }}
              />
              <Box
                className="gpdp-loader-dot"
                w="6px"
                h="6px"
                borderRadius="full"
                bg="#FFB87A"
                style={{ animation: 'gpdpDotBounce 1.2s ease-in-out 0.4s infinite' }}
              />
            </HStack>
          </HStack>
        </Stack>
      </Stack>
    </Flex>
  );
}
