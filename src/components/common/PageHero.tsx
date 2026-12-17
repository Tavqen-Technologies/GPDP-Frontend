'use client';

import type { ReactNode } from 'react';
import { BackButton, type BackButtonProps } from '@/components/navigation/back-button';
import { Breadcrumb, type BreadcrumbItem } from '@/components/navigation/breadcrumb';
import { getGpdpIconMeta, type GpdpIconKey } from '@/config/icon.config';
import { HEADER_GRADIENT_STYLE, ICON_STROKE_WIDTH, JIVNARA_SHADOWS, TRANSLUCENT_SURFACES } from '@/theme';
import { Box, Flex, Heading, HStack, Stack, Text } from '@chakra-ui/react';

export interface PageHeroProps {
  title: string;
  subtitle?: string;
  eyebrow?: string;
  breadcrumb?: readonly BreadcrumbItem[];
  backButton?: BackButtonProps;
  iconKey?: GpdpIconKey;
  icon?: ReactNode;
  iconColor?: string;
  iconBg?: string;
  gradient?: string;
  illustration?: ReactNode;
  primaryAction?: ReactNode;
  secondaryAction?: ReactNode;
  actions?: ReactNode;
  stats?: ReactNode;
  searchBar?: ReactNode;
  compact?: boolean;
}

export function PageHero({
  title,
  subtitle,
  eyebrow,
  breadcrumb,
  backButton,
  iconKey,
  icon,
  iconColor,
  iconBg,
  gradient,
  illustration,
  primaryAction,
  secondaryAction,
  actions,
  stats,
  searchBar,
  compact = false,
}: PageHeroProps) {
  const iconMeta = iconKey ? getGpdpIconMeta(iconKey) : undefined;
  const IconComp = iconMeta?.icon;
  const resolvedIconColor = iconColor ?? iconMeta?.palette.iconColor ?? '#075A95';
  const resolvedIconBg = iconBg ?? iconMeta?.palette.tileBg ?? '#E4F3FF';

  const heroBgStyle = gradient
    ? { backgroundImage: gradient, backgroundRepeat: 'no-repeat' }
    : HEADER_GRADIENT_STYLE;

  const hasActions = Boolean(primaryAction || secondaryAction || actions);

  return (
    <Box
      position="relative"
      overflow="hidden"
      borderRadius={{ base: '16px', md: '20px' }}
      borderWidth="1px"
      borderColor="#E6EDF4"
      p={compact ? { base: '4', md: '5' } : { base: '4', md: '6' }}
      boxShadow={JIVNARA_SHADOWS.cardAndKpi}
      style={heroBgStyle}
      width="full"
    >
      <Stack gap={compact ? 3 : 4} width="full" position="relative" zIndex={1}>
        {breadcrumb && breadcrumb.length > 0 ? <Breadcrumb items={breadcrumb} /> : null}

        {backButton ? (
          <Box alignSelf="flex-start">
            <BackButton {...backButton} />
          </Box>
        ) : null}

        <Flex
          direction={{ base: 'column', lg: 'row' }}
          align={{ base: 'stretch', lg: 'center' }}
          justify="space-between"
          gap={compact ? 4 : 6}
        >
          <Stack gap={compact ? 2 : 3} flex="1" minW={0}>
            {eyebrow ? (
              <Box
                display="inline-flex"
                alignSelf="flex-start"
                px="3"
                py="1"
                borderRadius="full"
                borderWidth="1px"
                borderColor="#D7E1EB"
                fontSize="0.75rem"
                fontWeight="700"
                color={resolvedIconColor}
                style={TRANSLUCENT_SURFACES.headerControl}
              >
                {eyebrow}
              </Box>
            ) : null}

            <HStack gap={{ base: '3', md: '4' }} align="flex-start">
              {(icon || IconComp) ? (
                <Flex
                  align="center"
                  justify="center"
                  flexShrink={0}
                  w={compact ? { base: '42px', md: '46px' } : { base: '48px', md: '54px' }}
                  h={compact ? { base: '42px', md: '46px' } : { base: '48px', md: '54px' }}
                  borderRadius="14px"
                  bg={resolvedIconBg}
                  color={resolvedIconColor}
                  borderWidth="1px"
                  borderColor="#FFFFFF"
                  boxShadow={JIVNARA_SHADOWS.searchAndButton}
                >
                  {icon ?? (IconComp ? <IconComp size={compact ? 22 : 26} strokeWidth={ICON_STROKE_WIDTH} /> : null)}
                </Flex>
              ) : null}

              <Stack gap={1.5} minW={0} flex="1">
                <Heading
                  as="h1"
                  fontSize={
                    compact
                      ? { base: '1.375rem', md: '1.625rem' }
                      : { base: '1.5rem', md: '1.95rem' }
                  }
                  fontWeight="700"
                  lineHeight="1.35"
                  color="#191D20"
                >
                  {title}
                </Heading>
                {subtitle ? (
                  <Text
                    fontSize={compact ? '0.9375rem' : { base: '0.9375rem', md: '1rem' }}
                    color="#344553"
                    lineHeight="1.55"
                    maxW="680px"
                  >
                    {subtitle}
                  </Text>
                ) : null}
              </Stack>
            </HStack>

            {hasActions ? (
              <Flex gap={3} flexWrap="wrap" align="center" pt={1}>
                {primaryAction}
                {secondaryAction}
                {actions}
              </Flex>
            ) : null}
          </Stack>

          {illustration ? (
            <Flex
              align="center"
              justify={{ base: 'center', lg: 'flex-end' }}
              flexShrink={0}
              maxW={compact ? { base: '120px', lg: '160px' } : { base: '180px', lg: '240px' }}
              display={compact ? { base: 'none', md: 'flex' } : 'flex'}
              alignSelf={{ base: 'center', lg: 'center' }}
            >
              {illustration}
            </Flex>
          ) : null}
        </Flex>

        {searchBar ? <Box width="full">{searchBar}</Box> : null}

        {stats ? <Box width="full">{stats}</Box> : null}
      </Stack>
    </Box>
  );
}
