import { Badge, Box, Flex, HStack, SimpleGrid, Stack, Text } from '@chakra-ui/react';
import { useQuery } from '@tanstack/react-query';
import { LuCircleCheck, LuClock, LuInfo, LuPhone } from 'react-icons/lu';
import { useLocale, useTranslations } from '@/i18n/I18nContext';
import { useState } from 'react';
import { BaseCard } from '@/components/cards/base-card';
import { PageHero } from '@/components/common/PageHero';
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
import { API_ENDPOINTS } from '@/services/api/endpoints';
import { apiGet } from '@/services/api/request';
import { useAuthStore } from '@/store';
import { CITIZEN_PASTEL_BADGES, ICON_SIZES, ICON_STROKE_WIDTH } from '@/theme';
import { type AppLocale, USER_ROLES, type Village, type Ward } from '@/types';
import { membersService } from '../services/members.service';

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

  const user = useAuthStore((state) => state.user);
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

  const villageQuery = useQuery({
    queryKey: QUERY_KEYS.public.village,
    queryFn: () => apiGet<{ village: Village; wards: Ward[] }>(API_ENDPOINTS.CITIZEN.VILLAGE),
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
      options: Array.from({ length: 15 }, (_, index) => {
        const num = String(index + 1).padStart(2, '0');
        return { value: num, label: `${tCommon('ward')} ${num}` };
      }),
    },
  ];

  const items = membersQuery.data?.data.items ?? [];
  const pagination = membersQuery.data?.data.pagination;
  const wards = villageQuery.data?.data.wards ?? [];

  const filteredWards = wards.filter((w) => {
    if (filters.ward && w.wardNumber !== filters.ward) return false;
    if (debouncedSearch) {
      const q = debouncedSearch.toLowerCase();
      return (
        w.panchName.toLowerCase().includes(q) ||
        w.wardNumber.includes(q) ||
        w.name[locale].toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <ResponsiveContainer>
      <Stack gap="5">
        <PageHero
          title={tMembers('title')}
          subtitle={
            locale === 'hi'
              ? 'गाँव के जनप्रतिनिधि, वार्ड पंच, शासकीय कर्मचारी और सहायता सेवाओं से जुड़ें।'
              : 'Connect with Panchayat officeholders, ward representatives, and village staff.'
          }
          iconKey="members"
          gradient="linear-gradient(120deg, #E0E7FF, #DBEAFE, #F0F5FF)"
          breadcrumb={[
            { label: tNav('home'), href: ROUTES.CITIZEN.ROOT },
            { label: tMembers('title') },
          ]}
          primaryAction={
            <AppLinkButton href={ROUTES.CITIZEN.VILLAGE_PROFILE} size="sm" variant="outline">
              {locale === 'hi' ? 'पंचायत कार्यालय संपर्क' : 'Panchayat Office Contact'}
            </AppLinkButton>
          }
        />

        <BaseCard>
          <Stack gap="3.5">
            <SearchBar
              label={tCommon('search')}
              placeholder={
                locale === 'hi'
                  ? 'नाम, वार्ड या पद से खोजें...'
                  : 'Search by representative name, ward, or role...'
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

        {/* Key Panchayat Officeholders (2-Col Desktop / 1-Col Mobile — PDF Pages 12 & 25) */}
        <Stack gap="3">
          <Text as="h2" textStyle="heading3">
            {locale === 'hi' ? 'मुख्य पंचायत पदाधिकारी व स्टाफ' : 'Panchayat Officeholders & Staff'}
          </Text>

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
              <SimpleGrid columns={{ base: 1, md: 2 }} gap="4">
                {items.map((member) => (
                  <BaseCard key={member.id}>
                    <Stack gap="3" h="full" justifyContent="space-between">
                      <Stack gap="2.5">
                        <HStack gap="3" alignItems="flex-start">
                          <Flex
                            w="10"
                            h="10"
                            borderRadius="full"
                            bg="citizen.pastelIndigoBg"
                            color="citizen.pastelIndigoFg"
                            alignItems="center"
                            justifyContent="center"
                            flexShrink={0}
                            aria-hidden="true"
                          >
                            <LuCircleCheck size={20} strokeWidth={ICON_STROKE_WIDTH} />
                          </Flex>
                          <Stack gap="0.5" minW="0" flex="1">
                            <HStack gap="2" flexWrap="wrap">
                              <Badge
                                bg={CITIZEN_PASTEL_BADGES.indigo.bg}
                                color={CITIZEN_PASTEL_BADGES.indigo.color}
                                size="sm"
                                borderRadius="full"
                                px="2.5"
                              >
                                {member.designation[locale]}
                              </Badge>
                              {member.wardNumber ? (
                                <Badge
                                  bg={CITIZEN_PASTEL_BADGES.blue.bg}
                                  color={CITIZEN_PASTEL_BADGES.blue.color}
                                  size="sm"
                                  borderRadius="full"
                                  px="2"
                                >
                                  {tCommon('ward')} {member.wardNumber}
                                </Badge>
                              ) : null}
                            </HStack>
                            <Text as="h3" textStyle="heading4" pt="0.5">
                              {member.fullName}
                            </Text>
                          </Stack>
                        </HStack>

                        <Text textStyle="bodySmall" color="fg.muted">
                          {member.bio[locale]}
                        </Text>

                        {member.officeHours ? (
                          <HStack gap="1.5" color="fg.muted">
                            <LuClock size={14} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
                            <Text textStyle="caption">{member.officeHours}</Text>
                          </HStack>
                        ) : null}
                      </Stack>

                      <Flex
                        justifyContent="space-between"
                        alignItems="center"
                        flexWrap="wrap"
                        gap="2"
                      >
                        <HStack
                          gap="1.5"
                          px="2.5"
                          py="1"
                          borderRadius="md"
                          bg="bg.subtle"
                          color="fg.default"
                        >
                          <LuPhone size={13} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
                          <Text fontSize="xs" fontWeight="semibold">
                            {member.publicDeskContact}
                          </Text>
                        </HStack>

                        <AppLinkButton
                          href={ROUTES.CITIZEN.MEMBER_DETAIL(member.id)}
                          size="sm"
                          variant="outline"
                        >
                          {tCommon('readMore')}
                        </AppLinkButton>
                      </Flex>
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

        {/* Ward Panch Directory (3-Col Desktop / 1-Col Mobile — PDF Pages 12 & 25) */}
        {filteredWards.length > 0 && !filters.role ? (
          <Stack gap="3">
            <Text as="h2" textStyle="heading3">
              {locale === 'hi' ? 'वार्ड पंच सूची' : 'Ward Panch Directory'}
            </Text>
            <SimpleGrid columns={{ base: 1, sm: 2, lg: 3 }} gap="3.5">
              {filteredWards.map((ward) => {
                const isOwnWard = Boolean(user?.wardNumber && user.wardNumber === ward.wardNumber);
                return (
                  <Box
                    key={ward.id}
                    p="4"
                    borderRadius="lg"
                    borderWidth="1px"
                    borderColor={isOwnWard ? 'citizen.borderGreen' : 'border.default'}
                    bg={isOwnWard ? 'citizen.surfaceGreen' : 'bg.surface'}
                  >
                    <Stack gap="2">
                      <HStack gap="2" flexWrap="wrap">
                        <Badge
                          bg={
                            isOwnWard
                              ? CITIZEN_PASTEL_BADGES.orange.bg
                              : CITIZEN_PASTEL_BADGES.blue.bg
                          }
                          color={
                            isOwnWard
                              ? CITIZEN_PASTEL_BADGES.orange.color
                              : CITIZEN_PASTEL_BADGES.blue.color
                          }
                          size="sm"
                          borderRadius="full"
                          px="2.5"
                        >
                          {ward.name[locale]}
                        </Badge>
                        {isOwnWard ? (
                          <Badge
                            bg={CITIZEN_PASTEL_BADGES.green.bg}
                            color={CITIZEN_PASTEL_BADGES.green.color}
                            size="sm"
                            borderRadius="full"
                            px="2"
                          >
                            {locale === 'hi' ? 'आपका वार्ड' : 'Your Ward'}
                          </Badge>
                        ) : null}
                      </HStack>

                      <Text textStyle="label" fontWeight="bold" color="fg.default">
                        {ward.panchName}
                      </Text>
                      <Text textStyle="caption" color="fg.muted">
                        {locale === 'hi' ? 'क्षेत्र' : 'Area'}: {ward.name[locale]}
                      </Text>
                    </Stack>
                  </Box>
                );
              })}
            </SimpleGrid>
          </Stack>
        ) : null}

        {/* Bottom Privacy Notice (PDF Pages 12 & 25) */}
        <HStack
          bg="citizen.infoBg"
          color="citizen.infoFg"
          borderWidth="1px"
          borderColor="citizen.infoBorder"
          borderRadius="lg"
          px="4"
          py="3"
          gap="2.5"
        >
          <LuInfo size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
          <Text fontSize="xs" fontWeight="medium">
            {locale === 'hi'
              ? 'गोपनीयता के लिए केवल अधिकृत ग्राम पंचायत सार्वजनिक कार्यालय संपर्क प्रदर्शित किए गए हैं।'
              : 'Only authorized Gram Panchayat public desk contacts are shown for citizen privacy.'}
          </Text>
        </HStack>
      </Stack>
    </ResponsiveContainer>
  );
}
