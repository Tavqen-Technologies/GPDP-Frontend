import { Box, Flex, Heading, Skeleton, Stack, Text } from '@chakra-ui/react';
import { LuArrowRight } from 'react-icons/lu';
import { Link } from 'react-router-dom';
import { AppButton } from '@/components/ui/button';
import { ICON_SIZES, ICON_STROKE_WIDTH } from '@/theme';
import type { ServiceCardProps } from './ServiceCard.types';

/**
 * Reusable service entry card.
 * Uses semantic Link for navigation or button for action without nested interactive elements.
 */
export function ServiceCard({
  title,
  description,
  icon,
  iconBg = 'action.primary.subtle',
  iconColor = 'action.primary',
  actionLabel,
  href,
  onAction,
  badge,
  disabled = false,
  loading = false,
}: ServiceCardProps) {
  if (loading) {
    return (
      <Box layerStyle="cardDefault" aria-busy="true">
        <Stack gap={3}>
          <Skeleton boxSize={10} borderRadius="md" />
          <Skeleton height="24px" width="70%" />
          <Skeleton height="16px" width="90%" />
        </Stack>
      </Box>
    );
  }

  return (
    <Box
      layerStyle="quickServiceCard"
      display="flex"
      flexDirection="column"
      justifyContent="space-between"
      gap={3}
      opacity={disabled ? 0.6 : 1}
      aria-disabled={disabled || undefined}
    >
      <Stack gap={2.5}>
        <Flex align="flex-start" justify="space-between" gap={3}>
          <Box
            display="inline-flex"
            alignItems="center"
            justifyContent="center"
            w="52px"
            h="52px"
            borderRadius="full"
            bg={iconBg}
            color={iconColor}
            flexShrink={0}
            aria-hidden="true"
          >
            {icon}
          </Box>
          {badge ? <Box flexShrink={0}>{badge}</Box> : null}
        </Flex>

        <Heading as="h3" textStyle="heading4" fontSize={{ base: '1rem', md: '1.0625rem' }}>
          {title}
        </Heading>

        {description ? (
          <Text textStyle="bodySmall" color="fg.muted" lineHeight="1.5">
            {description}
          </Text>
        ) : null}
      </Stack>

      {actionLabel ? (
        href && !disabled ? (
          <Box
            asChild
            display="inline-flex"
            alignItems="center"
            gap={1.5}
            fontWeight="semibold"
            fontSize="0.875rem"
            color="action.primary"
            minH="10"
            textDecoration="none"
            _hover={{ color: 'action.primary.hover', textDecoration: 'underline' }}
          >
            <Link to={href}>
              <span>{actionLabel}</span>
              <LuArrowRight size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
            </Link>
          </Box>
        ) : (
          <AppButton
            variant="outline"
            size="sm"
            disabled={disabled}
            onClick={onAction}
            endIcon={<LuArrowRight size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} />}
          >
            {actionLabel}
          </AppButton>
        )
      ) : null}
    </Box>
  );
}
