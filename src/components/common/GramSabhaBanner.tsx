'use client';

import { Box, Flex, HStack, Stack, Text } from '@chakra-ui/react';
import { CalendarDays, MapPin } from 'lucide-react';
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
 * Clean Gram Sabha briefing banner with date/time and location details.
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
      bg="#1E3A5F"
      color="#FFFFFF"
      p={{ base: '5', md: '6' }}
      boxShadow={JIVNARA_SHADOWS.cardAndKpi}
      h="full"
      display="flex"
      flexDirection="column"
      justifyContent="space-between"
    >
      <Stack gap="4" position="relative" zIndex={1} maxW={{ base: 'full', sm: '78%' }}>
        {eyebrow ? (
          <Text
            fontSize="0.75rem"
            fontWeight="700"
            letterSpacing="0.04em"
            color="#FFE5C1"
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
            <Text fontSize="0.9375rem" color="#DFE8FF" lineHeight="1.5">
              {subtitle}
            </Text>
          ) : null}
        </Stack>

        <Stack gap="2">
          <HStack gap="2.5" alignItems="center">
            <CalendarDays
              size={18}
              strokeWidth={ICON_STROKE_WIDTH}
              color="#FFE5C1"
              aria-hidden="true"
            />
            <Text fontSize="0.9375rem" fontWeight="600" color="#FFFFFF">
              {dateTimeText}
            </Text>
          </HStack>
          <HStack gap="2.5" alignItems="center">
            <MapPin size={18} strokeWidth={ICON_STROKE_WIDTH} color="#FFE5C1" aria-hidden="true" />
            <Text fontSize="0.9375rem" fontWeight="500" color="#FFF0DB">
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
            backgroundColor: '#1E3A5F',
            borderColor: '#FFE5C1',
            color: '#FFFFFF',
          }}
        >
          {ctaLabel}
        </AppLinkButton>
      </Flex>
    </Box>
  );
}
