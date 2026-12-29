import { Box, Flex, HStack, Stack, Text } from '@chakra-ui/react';
import { useLocale } from '@/i18n/I18nContext';
import { JIVNARA_SHADOWS } from '@/theme';
import { AppBackground } from './AppBackground';
import { BrandLogo } from './BrandLogo';

export interface GPDPBrandLoaderProps {
  label?: string;
  sublabel?: string;
  fullScreen?: boolean;
  localeOverride?: 'hi' | 'en';
  showBackground?: boolean;
}

/**
 * Custom branded full-screen & initialization loader reusing the original GPDP Landmark mark,
 * dual counter-rotating Jivnara rings (#0F3D6E, #E65100), and gentle upright breathing pulse.
 */
export function GPDPBrandLoader({
  label,
  sublabel,
  fullScreen = true,
  localeOverride,
  showBackground = true,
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
      className={showBackground ? 'gpdp-app-bg-host' : undefined}
      bg={showBackground ? undefined : 'rgba(253, 251, 247, 0.92)'}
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
        transition: 'opacity 220ms ease',
      }}
    >
      {showBackground ? <AppBackground variant="compact" /> : null}
      <Stack className="gpdp-app-bg-content" alignItems="center" gap="5" textAlign="center" maxW="360px">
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
            borderColor="#FFF2E6"
            borderTopColor="#FF7A00"
            borderRightColor="#E65100"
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
            borderColor="#EBF2F9"
            borderTopColor="#0F3D6E"
            borderLeftColor="#0F3D6E"
            style={{
              animation: 'gpdpSpinCw 1.45s cubic-bezier(0.55, 0.25, 0.45, 0.75) infinite',
              willChange: 'transform',
            }}
            aria-hidden="true"
          />

          {/* Central Upright GPDP Original Logo Container */}
          <Box
            className="gpdp-loader-breathe"
            style={{
              animation: 'gpdpLogoBreathe 2.1s ease-in-out infinite',
              willChange: 'transform',
            }}
          >
            <BrandLogo
              size={{ base: '56px', md: '72px' }}
              borderRadius="full"
              borderColor="#E7EDF3"
              boxShadow={JIVNARA_SHADOWS.cardAndKpi}
              decorative
            />
          </Box>
        </Flex>

        {/* Bilingual Title + Status + Animated Dots */}
        <Stack gap="1.5" alignItems="center">
            <Text
            fontSize={{ base: '1.0625rem', md: '1.25rem' }}
            fontWeight="700"
            color="#0F3D6E"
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
                bg="#E65100"
                style={{ animation: 'gpdpDotBounce 1.2s ease-in-out 0s infinite' }}
              />
              <Box
                className="gpdp-loader-dot"
                w="6px"
                h="6px"
                borderRadius="full"
                bg="#0F3D6E"
                style={{ animation: 'gpdpDotBounce 1.2s ease-in-out 0.2s infinite' }}
              />
              <Box
                className="gpdp-loader-dot"
                w="6px"
                h="6px"
                borderRadius="full"
                bg="#138808"
                style={{ animation: 'gpdpDotBounce 1.2s ease-in-out 0.4s infinite' }}
              />
            </HStack>
          </HStack>
        </Stack>
      </Stack>
    </Flex>
  );
}
