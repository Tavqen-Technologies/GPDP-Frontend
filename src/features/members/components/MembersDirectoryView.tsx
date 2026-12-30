import { Badge, Box, Flex, HStack, SimpleGrid, Stack, Text } from '@chakra-ui/react';
import { useQuery } from '@tanstack/react-query';
import { LuArrowRight, LuClock, LuInfo, LuPhone, LuUserCheck } from 'react-icons/lu';
import { Link } from 'react-router-dom';
import { useLocale, useTranslations } from '@/i18n/I18nContext';
import { useState } from 'react';
import { CitizenPageHero } from '@/components/common/CitizenPageHero';
import { RepresentativeAvatar } from '@/components/common/RepresentativeAvatar';
import { ResponsiveContainer } from '@/components/common/responsive-container';
import { FilterBar, type FilterValues } from '@/components/data-display/filter-bar';
import { Pagination } from '@/components/data-display/pagination';
import { SearchBar } from '@/components/data-display/search-bar';
import { EmptyState } from '@/components/feedback/empty-state';
import { ErrorState } from '@/components/feedback/error-state';
import { CardSkeleton } from '@/components/feedback/skeletons';
import { AppLinkButton } from '@/components/ui/button';
import { HomeSectionHeading } from '@/components/home/HomeSectionHeading';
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
  USER_ROLES.MATE,
];

const CARD_STYLE = {
  bg: '#FFFFFF',
  borderRadius: '12px',
  borderWidth: '1px',
  borderColor: '#E2E8F0',
  boxShadow: '0 2px 8px rgba(18, 54, 91, 0.04)',
} as const;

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
    <Box w="full">
      {/* Two-Column Hero with Panchayat Representatives Illustration */}
      <CitizenPageHero
        title={tMembers('title')}
        subtitle={
          locale === 'hi'
            ? 'गाँव के जनप्रतिनिधि, वार्ड पंच, शासकीय कर्मचारी और अधिकृत कार्यालय संपर्क विवरण।'
            : 'Connect with Panchayat officeholders, ward representatives, and village staff.'
        }
        icon={<LuUserCheck size={24} strokeWidth={ICON_STROKE_WIDTH} />}
        iconBg="#EAF2F8"
        iconColor="#12365B"
        imageSrc="/images/heroes/panchayat-members-hero.jpg"
        imageAlt={
          locale === 'hi'
            ? 'ग्राम पंचायत भवन के बाहर पंचायत प्रतिनिधि समूह चित्र'
            : 'Illustrative group of Gram Panchayat representatives outside village Panchayat Bhawan'
        }
        imageConfig={{
          objectFit: 'cover',
          objectPosition: 'center 35%',
        }}
        breadcrumb={[
          { label: tNav('home'), href: ROUTES.CITIZEN.ROOT },
          { label: tMembers('title') },
        ]}
        actions={
          <AppLinkButton href={ROUTES.CITIZEN.VILLAGE_PROFILE} size="sm" variant="outline">
            {locale === 'hi' ? 'पंचायत कार्यालय संपर्क' : 'Panchayat Office Contact'}
          </AppLinkButton>
        }
      />

      <ResponsiveContainer py={{ base: 4, md: 5 }}>
        <Stack gap="6">
          {/* Search & Dropdown Filter Bar */}
          <Box {...CARD_STYLE} p={{ base: '4', md: '5' }}>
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
          </Box>

          {/* Key Panchayat Officeholders (2-Col Desktop Grid, Photo on Right) */}
          <Stack gap="4">
            <HomeSectionHeading
              title={
                locale === 'hi'
                  ? 'मुख्य पंचायत पदाधिकारी व स्टाफ'
                  : 'Panchayat Officeholders & Staff'
              }
            />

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
                    <Flex
                      key={member.id}
                      {...CARD_STYLE}
                      direction="column"
                      justifyContent="space-between"
                      gap="4"
                      p={{ base: '4', md: '5' }}
                      h="full"
                      transition="border-color 160ms ease, box-shadow 160ms ease"
                      _hover={{
                        borderColor: '#12365B',
                        boxShadow: '0 8px 20px rgba(18, 54, 91, 0.08)',
                      }}
                    >
                      {/* Top Row: Details on Left, Profile Photo on Right */}
                      <Flex
                        justifyContent="space-between"
                        alignItems="flex-start"
                        gap="4"
                      >
                        <Stack gap="2" minW="0" flex="1">
                          <HStack gap="1.5" flexWrap="wrap">
                            <Badge
                              bg="#FFF3E5"
                              color="#9A4205"
                              borderWidth="1px"
                              borderColor="#F5D0AD"
                              size="sm"
                              borderRadius="full"
                              px="2.5"
                              fontWeight="700"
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

                          <Text
                            as="h3"
                            fontSize="1.125rem"
                            fontWeight="700"
                            color="#12365B"
                            lineHeight="1.3"
                          >
                            {member.fullName}
                          </Text>

                          <Text fontSize="0.8125rem" color="#475569" lineHeight="1.5">
                            {member.bio[locale]}
                          </Text>

                          {member.officeHours ? (
                            <HStack gap="1.5" color="#667085">
                              <LuClock size={14} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
                              <Text fontSize="0.75rem" fontWeight="500">
                                {member.officeHours}
                              </Text>
                            </HStack>
                          ) : null}
                        </Stack>

                        {/* Dynamic Representative Profile Photo on Right Side */}
                        <RepresentativeAvatar
                          src={member.profileImageUrl}
                          name={member.fullName}
                          initials={member.avatarInitials}
                          size="82px"
                          bg="#EAF2F8"
                          color="#12365B"
                          borderColor="#E2E8F0"
                          fontSize="1.375rem"
                          rounded="12px"
                        />
                      </Flex>

                      {/* Bottom Bar: Authorized Contact & Read Details */}
                      <Flex
                        justifyContent="space-between"
                        alignItems="center"
                        flexWrap="wrap"
                        gap="2.5"
                        pt="3"
                        borderTopWidth="1px"
                        borderColor="#E2E8F0"
                      >
                        <HStack
                          gap="1.5"
                          px="3"
                          py="1.5"
                          borderRadius="full"
                          bg="#E9F5EC"
                          borderWidth="1px"
                          borderColor="#C6E6CE"
                          color="#1E6A2F"
                        >
                          <LuPhone size={13} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
                          <Text fontSize="0.8125rem" fontWeight="700">
                            {member.publicDeskContact}
                          </Text>
                        </HStack>

                        <Box
                          asChild
                          display="inline-flex"
                          alignItems="center"
                          gap="1"
                          fontSize="0.8125rem"
                          fontWeight="700"
                          color="#12365B"
                          textDecoration="none"
                          _hover={{ color: '#E87919', textDecoration: 'underline' }}
                        >
                          <Link to={ROUTES.CITIZEN.MEMBER_DETAIL(member.id)}>
                            <span>{tCommon('readMore')}</span>
                            <LuArrowRight size={14} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
                          </Link>
                        </Box>
                      </Flex>
                    </Flex>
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

          {/* Ward Panch Directory (3-Col Desktop Grid, User's Ward Highlighted with Subtle Orange Border) */}
          {filteredWards.length > 0 && !filters.role ? (
            <Stack gap="4">
              <HomeSectionHeading
                title={locale === 'hi' ? 'वार्ड पंच सूची' : 'Ward Panch Directory'}
              />
              <SimpleGrid columns={{ base: 1, sm: 2, lg: 3 }} gap="3.5">
                {filteredWards.map((ward) => {
                  const isOwnWard = Boolean(
                    user?.wardNumber && user.wardNumber === ward.wardNumber,
                  );
                  return (
                    <Box
                      key={ward.id}
                      p="4"
                      borderRadius="12px"
                      borderWidth={isOwnWard ? '2px' : '1px'}
                      borderColor={isOwnWard ? '#E87919' : '#E2E8F0'}
                      bg={isOwnWard ? '#FFF3E5' : '#FFFFFF'}
                      boxShadow="0 2px 6px rgba(18, 54, 91, 0.04)"
                    >
                      <HStack justifyContent="space-between" alignItems="center" gap="3">
                        <Stack gap="1.5" minW="0" flex="1">
                          <HStack gap="2" flexWrap="wrap">
                            <Badge
                              bg={isOwnWard ? '#E87919' : '#EAF2F8'}
                              color={isOwnWard ? '#FFFFFF' : '#12365B'}
                              size="sm"
                              borderRadius="full"
                              px="2.5"
                              fontWeight="700"
                            >
                              {ward.name[locale]}
                            </Badge>
                            {isOwnWard ? (
                              <Badge
                                bg="#FFFFFF"
                                color="#C9610D"
                                borderWidth="1px"
                                borderColor="#F5D0AD"
                                size="sm"
                                borderRadius="full"
                                px="2"
                                fontWeight="700"
                              >
                                {locale === 'hi' ? 'आपका वार्ड' : 'Your Ward'}
                              </Badge>
                            ) : null}
                          </HStack>

                          <Text fontSize="0.96875rem" fontWeight="700" color="#12365B">
                            {ward.panchName}
                          </Text>
                          <Text fontSize="0.75rem" color="#667085">
                            {locale === 'hi' ? 'क्षेत्र' : 'Area'}: {ward.name[locale]}
                          </Text>
                        </Stack>

                        <RepresentativeAvatar
                          src={ward.panchPhotoUrl}
                          name={ward.panchName}
                          size="46px"
                          bg={isOwnWard ? '#FFFFFF' : '#EAF2F8'}
                          color="#12365B"
                          borderColor={isOwnWard ? '#F5D0AD' : '#E2E8F0'}
                          fontSize="0.875rem"
                        />
                      </HStack>
                    </Box>
                  );
                })}
              </SimpleGrid>
            </Stack>
          ) : null}

          {/* Bottom Privacy Notice */}
          <HStack
            bg="#EAF2F8"
            color="#12365B"
            borderWidth="1px"
            borderColor="#CBDCEB"
            borderRadius="10px"
            px="4"
            py="3"
            gap="2.5"
          >
            <LuInfo size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
            <Text fontSize="0.75rem" fontWeight="600">
              {locale === 'hi'
                ? 'गोपनीयता के लिए केवल अधिकृत ग्राम पंचायत सार्वजनिक कार्यालय संपर्क प्रदर्शित किए गए हैं।'
                : 'Only authorized Gram Panchayat public desk contacts are shown for citizen privacy.'}
            </Text>
          </HStack>
        </Stack>
      </ResponsiveContainer>
    </Box>
  );
}
