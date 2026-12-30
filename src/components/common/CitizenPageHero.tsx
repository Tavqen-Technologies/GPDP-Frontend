import { Box, chakra, Flex, Grid, Heading, HStack, Stack, Text } from '@chakra-ui/react';
import type { ReactNode } from 'react';
import { ResponsiveContainer } from '@/components/common/responsive-container';
import { Breadcrumb, type BreadcrumbItem } from '@/components/navigation/breadcrumb';
import {
  CITIZEN_HERO_IMAGE_CONFIG,
  CITIZEN_HERO_SPACING_CONFIG,
  type CitizenHeroImageConfig,
} from '@/config/hero.config';

export interface CitizenPageHeroProps {
  title: string;
  subtitle?: string;
  breadcrumb?: readonly BreadcrumbItem[];
  icon?: ReactNode;
  iconBg?: string;
  iconColor?: string;
  actions?: ReactNode;
  imageSrc?: string;
  imageAlt?: string;
  /** Optional per-page overrides merged with CITIZEN_HERO_IMAGE_CONFIG */
  imageConfig?: Partial<CitizenHeroImageConfig>;
  compact?: boolean;
}

/**
 * Shared unified warm-cream hero banner wrapped in ResponsiveContainer so its
 * outer left and right edges align consistently with lower page sections.
 *
 * Image sizing, vertical offset, and spacing are centrally controlled in
 * `src/config/hero.config.ts`.
 */
export function CitizenPageHero({
  title,
  subtitle,
  breadcrumb,
  icon,
  iconBg = '#FFFFFF',
  iconColor = '#12365B',
  actions,
  imageSrc,
  imageAlt,
  imageConfig,
  compact = false,
}: CitizenPageHeroProps) {
  const hasImage = Boolean(imageSrc);
  const resolvedImage: CitizenHeroImageConfig = {
    ...CITIZEN_HERO_IMAGE_CONFIG,
    ...imageConfig,
  };

  return (
    <Box
      position="relative"
      overflow="hidden"
      w="full"
      bg="transparent"
      style={{
        background:
          'linear-gradient(180deg, rgba(255, 243, 229, 0.42) 0%, rgba(253, 251, 247, 0) 100%)',
      }}
    >
      <ResponsiveContainer py={0}>
        <Box
          pt={compact ? { base: 5, md: 6 } : CITIZEN_HERO_SPACING_CONFIG.paddingTop}
          pb={compact ? { base: 5, md: 6 } : CITIZEN_HERO_SPACING_CONFIG.paddingBottom}
        >
          <Grid
            templateColumns={hasImage ? resolvedImage.gridTemplateColumns : '1fr'}
            gap={hasImage ? CITIZEN_HERO_SPACING_CONFIG.columnGap : 0}
            alignItems="center"
          >
            {/* Left Column: Sharp Text Content */}
            <Flex
              direction="column"
              justifyContent="center"
              position="relative"
              zIndex={1}
              minW={0}
            >
              {breadcrumb && breadcrumb.length > 0 ? (
                <Box mb={compact ? 3 : 4}>
                  <Breadcrumb items={breadcrumb} />
                </Box>
              ) : null}

              <Stack gap={compact ? 2.5 : 3.5} minW={0}>
                <HStack gap="3.5" alignItems="flex-start">
                  {icon ? (
                    <Flex
                      w={compact ? '46px' : { base: '48px', md: '54px' }}
                      h={compact ? '46px' : { base: '48px', md: '54px' }}
                      borderRadius="12px"
                      bg={iconBg}
                      color={iconColor}
                      borderWidth="1px"
                      borderColor="#F2DFCA"
                      boxShadow="0 2px 8px rgba(18, 54, 91, 0.06)"
                      alignItems="center"
                      justifyContent="center"
                      flexShrink={0}
                      aria-hidden="true"
                    >
                      {icon}
                    </Flex>
                  ) : null}

                  <Stack gap="1.5" minW={0} flex="1">
                    <Heading
                      as="h1"
                      fontSize={
                        compact
                          ? { base: '1.5rem', md: '1.875rem' }
                          : { base: '1.625rem', md: '2.125rem' }
                      }
                      fontWeight="800"
                      color="#12365B"
                      lineHeight="1.22"
                      letterSpacing="-0.015em"
                    >
                      {title}
                    </Heading>

                    <HStack
                      gap="0"
                      h="3.5px"
                      w="68px"
                      borderRadius="full"
                      overflow="hidden"
                      aria-hidden="true"
                    >
                      <Box flex="1" h="full" bg="#E87919" />
                      <Box flex="1" h="full" bg="#FFFFFF" borderY="0.5px solid #E2E8F0" />
                      <Box flex="1" h="full" bg="#27833B" />
                    </HStack>
                  </Stack>
                </HStack>

                {subtitle ? (
                  <Text
                    fontSize={{ base: '0.9rem', md: '1rem' }}
                    color="#475569"
                    lineHeight="1.6"
                    maxW="640px"
                  >
                    {subtitle}
                  </Text>
                ) : null}

                {actions ? (
                  <HStack gap="2.5" flexWrap="wrap" pt="1">
                    {actions}
                  </HStack>
                ) : null}
              </Stack>
            </Flex>

            {/* Right Column: Sharp Full-Width Hero Image (0px radius, no border, no shadow, no blur) */}
            {hasImage ? (
              <Box
                position="relative"
                overflow="hidden"
                w={resolvedImage.width}
                maxW={resolvedImage.maxWidth}
                pt={resolvedImage.imageOffsetY}
                borderRadius="0px"
                borderWidth="0"
                boxShadow="none"
                bg="transparent"
              >
                <Box
                  w="100%"
                  h={resolvedImage.height}
                  aspectRatio={resolvedImage.aspectRatio}
                  overflow="hidden"
                  bg={resolvedImage.frameBg}
                >
                  <chakra.img
                    src={imageSrc!}
                    alt={imageAlt ?? title}
                    w="100%"
                    h={resolvedImage.height === 'auto' ? 'auto' : '100%'}
                    objectFit={resolvedImage.objectFit}
                    objectPosition={resolvedImage.objectPosition}
                    borderRadius="0px"
                    opacity={1}
                    display="block"
                    loading="eager"
                    decoding="async"
                  />
                </Box>
              </Box>
            ) : null}
          </Grid>
        </Box>
      </ResponsiveContainer>

      {/* Subtle Curved Wave Transition Below Hero Into Ivory Page Background */}
      <Box
        w="full"
        h={{ base: '24px', md: '34px' }}
        pointerEvents="none"
        aria-hidden="true"
        position="relative"
        zIndex={1}
        mt="-1"
      >
        <svg
          viewBox="0 0 1440 44"
          fill="none"
          preserveAspectRatio="none"
          style={{ width: '100%', height: '100%', display: 'block' }}
        >
          <path
            d="M0 12C300 40 620 -6 960 20C1190 36 1340 18 1440 8VF44H0V12Z"
            fill="#F9DEC1"
            fillOpacity="0.4"
          />
          <path
            d="M0 24C360 44 740 4 1100 28C1260 38 1360 30 1440 22V44H0V24Z"
            fill="#FAF9F3"
          />
        </svg>
      </Box>
    </Box>
  );
}
