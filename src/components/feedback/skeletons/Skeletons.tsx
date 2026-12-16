'use client';

import { Box, SimpleGrid, Skeleton, Stack } from '@chakra-ui/react';

export function CardSkeleton({ count = 3 }: { count?: number }) {
  return (
    <SimpleGrid columns={{ base: 1, md: 3 }} gap={4} width="full" aria-busy="true">
      {Array.from({ length: count }).map((_, index) => (
        <Box key={index} layerStyle="cardDefault">
          <Stack gap={3}>
            <Skeleton height="20px" width="60%" />
            <Skeleton height="16px" width="90%" />
            <Skeleton height="16px" width="75%" />
          </Stack>
        </Box>
      ))}
    </SimpleGrid>
  );
}

export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <Stack gap={2.5} width="full" aria-busy="true">
      <Skeleton height="44px" width="full" borderRadius="md" />
      {Array.from({ length: rows }).map((_, index) => (
        <Skeleton key={index} height="48px" width="full" borderRadius="md" />
      ))}
    </Stack>
  );
}

export function ListSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <Stack gap={3} width="full" aria-busy="true">
      {Array.from({ length: rows }).map((_, index) => (
        <Box key={index} layerStyle="cardDefault">
          <Stack gap={2}>
            <Skeleton height="18px" width="45%" />
            <Skeleton height="14px" width="80%" />
          </Stack>
        </Box>
      ))}
    </Stack>
  );
}

export function FormSkeleton({ fields = 4 }: { fields?: number }) {
  return (
    <Stack gap={4} width="full" aria-busy="true">
      {Array.from({ length: fields }).map((_, index) => (
        <Stack key={index} gap={1.5}>
          <Skeleton height="14px" width="35%" />
          <Skeleton height="44px" width="full" borderRadius="md" />
        </Stack>
      ))}
    </Stack>
  );
}
