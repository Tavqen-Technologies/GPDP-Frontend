'use client';

import { Box, Flex, Grid, SimpleGrid, Skeleton, Stack } from '@chakra-ui/react';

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

export function StatCardsSkeleton({ count = 4 }: { count?: number }) {
  return (
    <Grid
      templateColumns={{ base: '1fr', sm: 'repeat(2, 1fr)', xl: 'repeat(4, 1fr)' }}
      gap="4"
      width="full"
      aria-busy="true"
    >
      {Array.from({ length: count }).map((_, index) => (
        <Box
          key={index}
          bg="#FFFFFF"
          borderWidth="1px"
          borderColor="#E4EAF5"
          borderRadius="14px"
          p="5"
        >
          <Flex justifyContent="space-between" alignItems="flex-start" gap="3">
            <Stack gap="2" flex="1">
              <Skeleton height="14px" width="65%" />
              <Skeleton height="28px" width="45%" />
            </Stack>
            <Skeleton height="40px" width="40px" borderRadius="10px" />
          </Flex>
        </Box>
      ))}
    </Grid>
  );
}

export function ChartSkeleton() {
  return (
    <Box
      bg="#FFFFFF"
      borderWidth="1px"
      borderColor="#E4EAF5"
      borderRadius="14px"
      p="5"
      width="full"
      aria-busy="true"
    >
      <Stack gap="4">
        <Skeleton height="18px" width="45%" />
        <Flex alignItems="flex-end" gap="3" h="170px" pt="4">
          {[55, 80, 62, 90, 74, 86].map((h, i) => (
            <Skeleton key={i} flex="1" height={`${h}%`} borderTopRadius="8px" />
          ))}
        </Flex>
      </Stack>
    </Box>
  );
}

export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <Stack gap={2.5} width="full" aria-busy="true">
      <Skeleton height="44px" width="full" borderRadius="md" />
      {Array.from({ length: rows }).map((_, index) => (
        <Skeleton key={index} height="52px" width="full" borderRadius="md" />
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

export function ServiceCardSkeleton({ count = 4 }: { count?: number }) {
  return <CardSkeleton count={count} />;
}

export function NoticeCardSkeleton({ count = 4 }: { count?: number }) {
  return <ListSkeleton rows={count} />;
}

export function SchemeCardSkeleton({ count = 4 }: { count?: number }) {
  return <CardSkeleton count={count} />;
}

export function ProjectCardSkeleton({ count = 4 }: { count?: number }) {
  return <CardSkeleton count={count} />;
}

export function NotificationsSkeleton({ rows = 5 }: { rows?: number }) {
  return <ListSkeleton rows={rows} />;
}

export function ProfileSkeleton() {
  return (
    <Box
      bg="#FFFFFF"
      borderWidth="1px"
      borderColor="#E4EAF5"
      borderRadius="14px"
      p="5"
      aria-busy="true"
    >
      <Stack gap="4">
        <Flex alignItems="center" gap="4">
          <Skeleton height="56px" width="56px" borderRadius="full" />
          <Stack gap="2" flex="1">
            <Skeleton height="18px" width="45%" />
            <Skeleton height="14px" width="30%" />
          </Stack>
        </Flex>
        <FormSkeleton fields={3} />
      </Stack>
    </Box>
  );
}

export function ComplaintDetailSkeleton() {
  return (
    <Stack gap="5" aria-busy="true">
      <Box bg="#FFFFFF" borderWidth="1px" borderColor="#E4EAF5" borderRadius="14px" p="5">
        <Stack gap="3">
          <Skeleton height="22px" width="55%" />
          <Skeleton height="16px" width="90%" />
          <Skeleton height="16px" width="75%" />
        </Stack>
      </Box>
      <ListSkeleton rows={3} />
    </Stack>
  );
}

export function DashboardSkeleton() {
  return (
    <Stack gap="5" width="full" aria-busy="true">
      <Skeleton height="118px" width="full" borderRadius="16px" />
      <StatCardsSkeleton count={4} />
      <Grid templateColumns={{ base: '1fr', lg: '7fr 5fr' }} gap="5">
        <ChartSkeleton />
        <ChartSkeleton />
      </Grid>
      <TableSkeleton rows={4} />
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
