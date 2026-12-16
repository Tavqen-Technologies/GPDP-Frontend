'use client';

import { Badge, Box, Flex, HStack, SimpleGrid, Stack, Text } from '@chakra-ui/react';
import { useQuery } from '@tanstack/react-query';
import { Clock, Phone } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';
import { BaseCard } from '@/components/cards/base-card';
import { PageHeader } from '@/components/common/page-header';
import { ResponsiveContainer } from '@/components/common/responsive-container';
import { FilterBar, type FilterValues } from '@/components/data-display/filter-bar';
import { Pagination } from '@/components/data-display/pagination';
import { SearchBar } from '@/components/data-display/search-bar';
import { EmptyState } from '@/components/feedback/empty-state';
import { ErrorState } from '@/components/feedback/error-state';
import { CardSkeleton } from '@/components/feedback/skeletons';
import { AppLinkButton } from '@/components/ui/button';
import { ROLES_CONFIG } from '@/config/roles.config';
import { ROUTES } from '@/config/routes.config';
import { useDebounce } from '@/hooks';
import { QUERY_KEYS } from '@/lib/query-keys';
import { useMocksReady } from '@/mocks/MockProvider';
import { ICON_SIZES, ICON_STROKE_WIDTH } from '@/theme';
import { type AppLocale, USER_ROLES } from '@/types';
import { membersService } from '../services/members.service';

const WARD_OPTIONS = Array.from({ length: 15 }, (_, index) => {
  const num = String(index + 1).padStart(2, '0');
  return { value: num, label: `वार्ड ${num}` };
});

const ROLE_FILTER_LIST = [
  USER_ROLES.SARPANCH,
  USER_ROLES.UP_SARPANCH,
  USER_ROLES.SACHIV,
  USER_ROLES.SAHAYAK_SACHIV,
  USER_ROLES.PANCH,
  USER_ROLES.GRS,
  USER_ROLES.KOTWAR,
];

export function MembersDirectoryView() {
  const locale = useLocale() as AppLocale;
  const tCommon = useTranslations('common');
  const tNav = useTranslations('navigation');
  const tMembers = useTranslations('members');
  const tErrors = useTranslations('errors');

  const mocksReady = useMocksReady();
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search.trim(), 300);
  const [filters, setFilters] = useState<FilterValues>({ role: '', ward: '' });
  const [page, setPage] = useState(1);

  const queryParams = {
    page,
    limit: 9,
    search: debouncedSearch || undefined,
    role: filters.role || undefined,
    ward: filters.ward || undefined,
  };

  const membersQuery = useQuery({
    queryKey: QUERY_KEYS.public.members(queryParams),
    queryFn: () => membersService.list(queryParams),
    enabled: mocksReady,
  });

  const filterDefs = [
    {
      id: 'role',
      label: locale === 'hi' ? 'पद / भूमिका' : 'Designation',
      placeholder: tCommon('all'),
      options: ROLE_FILTER_LIST.map((r) => ({
        value: r,
        label: ROLES_CONFIG[r].displayName[locale],
      })),
    },
    {
      id: 'ward',
      label: tCommon('ward'),
      placeholder: tCommon('all'),
      options: WARD_OPTIONS,
    },
  ];

  const items = membersQuery.data?.data.items ?? [];
  const pagination = membersQuery.data?.data.pagination;

  return (
    <ResponsiveContainer>
      <Stack gap="5">
        <PageHeader
          title={tMembers('title')}
          breadcrumb={[
            { label: tNav('home'), href: ROUTES.CITIZEN.ROOT },
            { label: tMembers('title') },
          ]}
        />

        <BaseCard>
          <Stack gap="4">
            <SearchBar
              label={tCommon('search')}
              placeholder={
                locale === 'hi' ? 'नाम या पद से खोजें...' : 'Search by representative name or role...'
              }
              value={search}
              onChange={(next) => {
                setSearch(next);
                setPage(1);
              }}
            />

            <FilterBar
              filters={filterDefs}
              values={filters}
              onChange={(id, val) => {
                setFilters((prev) => ({ ...prev, [id]: val }));
                setPage(1);
              }}
              onClearAll={() => {
                setFilters({ role: '', ward: '' });
                setSearch('');
                setPage(1);
              }}
            />
          </Stack>
        </BaseCard>

        {!mocksReady || membersQuery.isLoading ? (
          <CardSkeleton count={3} />
        ) : membersQuery.isError ? (
          <ErrorState
            title={tErrors('genericTitle')}
            description={tErrors('genericDescription')}
            retryLabel={tCommon('retry')}
            onRetry={() => void membersQuery.refetch()}
          />
        ) : items.length === 0 ? (
          <EmptyState title={tMembers('noMembers')} />
        ) : (
          <Stack gap="4">
            <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} gap="4">
              {items.map((member) => (
                <BaseCard key={member.id}>
                  <Stack gap="3" h="full" justifyContent="space-between">
                    <Stack gap="2.5">
                      <HStack gap="3">
                        <Flex
                          w="12"
                          h="12"
                          borderRadius="full"
                          bg="primary.100"
                          color="action.primary"
                          fontWeight="bold"
                          alignItems="center"
                          justifyContent="center"
                          flexShrink={0}
                        >
                          {member.avatarInitials}
                        </Flex>
                        <Stack gap="0.5" minW="0">
                          <Text as="h3" textStyle="heading4" truncate>
                            {member.fullName}
                          </Text>
                          <HStack gap="1.5" flexWrap="wrap">
                            <Badge
                              bg="action.primary.subtle"
                              color="action.primary"
                              variant="subtle"
                              size="sm"
                            >
                              {member.designation[locale]}
                            </Badge>
                            {member.wardNumber ? (
                              <Badge variant="outline" size="sm">
                                {tCommon('ward')} {member.wardNumber}
                              </Badge>
                            ) : null}
                          </HStack>
                        </Stack>
                      </HStack>

                      <Text textStyle="bodySmall" color="fg.muted">
                        {member.bio[locale]}
                      </Text>

                      {member.officeHours ? (
                        <HStack gap="1.5" color="fg.muted">
                          <Clock
                            size={ICON_SIZES.sm}
                            strokeWidth={ICON_STROKE_WIDTH}
                            aria-hidden="true"
                          />
                          <Text textStyle="caption">{member.officeHours}</Text>
                        </HStack>
                      ) : null}

                      <HStack gap="1.5" color="fg.default">
                        <Phone
                          size={ICON_SIZES.sm}
                          strokeWidth={ICON_STROKE_WIDTH}
                          aria-hidden="true"
                        />
                        <Text textStyle="bodySmall" fontWeight="medium">
                          {member.publicDeskContact}
                        </Text>
                      </HStack>
                    </Stack>

                    <Box alignSelf="flex-start">
                      <AppLinkButton
                        href={ROUTES.CITIZEN.MEMBER_DETAIL(member.id)}
                        size="sm"
                        variant="outline"
                      >
                        {tCommon('readMore')}
                      </AppLinkButton>
                    </Box>
                  </Stack>
                </BaseCard>
              ))}
            </SimpleGrid>

            {pagination ? (
              <Pagination
                page={pagination.page}
                totalItems={pagination.totalItems}
                pageSize={pagination.limit}
                onPageChange={setPage}
              />
            ) : null}
          </Stack>
        )}
      </Stack>
    </ResponsiveContainer>
  );
}
