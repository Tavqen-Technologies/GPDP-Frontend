'use client';

import { Badge, Box, Container, Heading, HStack, Stack, Text } from '@chakra-ui/react';
import { CheckCircle2 } from 'lucide-react';

interface SetupVerificationProps {
  badge: string;
  heading: string;
  subheading: string;
  chakraStatus: string;
  localeStatus: string;
}

/**
 * Temporary Phase 01 component solely to verify Chakra UI v3 and i18n rendering.
 */
export function SetupVerification({
  badge,
  heading,
  subheading,
  chakraStatus,
  localeStatus,
}: SetupVerificationProps) {
  return (
    <Container maxW="container.md" py={12} px={4}>
      <Box borderWidth="1px" borderRadius="lg" p={6}>
        <Stack gap={4}>
          <Badge alignSelf="flex-start" colorPalette="green">
            {badge}
          </Badge>
          <Heading as="h1" size="xl">
            {heading}
          </Heading>
          <Text color="fg.muted">{subheading}</Text>
          <Stack gap={2} pt={2}>
            <HStack gap={2}>
              <CheckCircle2 size={18} aria-hidden="true" />
              <Text fontSize="sm">{chakraStatus}</Text>
            </HStack>
            <HStack gap={2}>
              <CheckCircle2 size={18} aria-hidden="true" />
              <Text fontSize="sm">{localeStatus}</Text>
            </HStack>
          </Stack>
        </Stack>
      </Box>
    </Container>
  );
}
