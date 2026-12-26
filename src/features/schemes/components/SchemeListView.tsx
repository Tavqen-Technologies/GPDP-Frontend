import { Badge, Box, chakra, Flex, Grid, HStack, SimpleGrid, Stack, Text } from '@chakra-ui/react';
import { useQuery } from '@tanstack/react-query';
import {
  LuArrowRight,
  LuAward,
  LuBriefcase,
  LuBuilding2,
  LuCpu,
  LuGraduationCap,
  LuHeartHandshake,
  LuHeartPulse,
  LuHouse,
  LuInfo,
  LuPickaxe,
  LuSparkles,
  LuSprout,
  LuWallet,
} from 'react-icons/lu';
import { Link } from 'react-router-dom';
import { useLocale, useTranslations } from '@/i18n/I18nContext';
import { useState } from 'react';
import { CategoryFilterChips } from '@/components/common/CategoryFilterChips';
import { CitizenPageHero } from '@/components/common/CitizenPageHero';
import { ResponsiveContainer } from '@/components/common/responsive-container';
import { Pagination } from '@/components/data-display/pagination';
import { SearchBar } from '@/components/data-display/search-bar';
import { EmptyState } from '@/components/feedback/empty-state';
import { ErrorState } from '@/components/feedback/error-state';
import { CardSkeleton } from '@/components/feedback/skeletons';
import { SwitchField } from '@/components/forms/switch-field';
import { PRIMARY_SCHEME_CATEGORIES, SCHEME_CATEGORY_LABELS } from '@/constants/citizen.constants';
import { ROUTES } from '@/config/routes.config';
import { useDebounce } from '@/hooks';
import { QUERY_KEYS } from '@/lib/query-keys';
import { useMocksReady } from '@/mocks/MockProvider';
import {
  CITIZEN_PASTEL_BADGES,
  type CitizenPastelTone,
  ICON_SIZES,
  ICON_STROKE_WIDTH,
} from '@/theme';
import type { AppLocale, SchemeCategory } from '@/types';
import { formatDate } from '@/utils/format-date';
import { schemeService } from '../services/scheme.service';

const SCHEME_TONE: Record<SchemeCategory, CitizenPastelTone> = {
  AGRICULTURE: 'green',
  EDUCATION: 'purple',
  EMPLOYMENT: 'blue',
  HOUSING: 'green',
  HEALTHCARE: 'green',
  WOMEN_AND_CHILD: 'orange',
  PENSION: 'blue',
  RURAL_DEVELOPMENT: 'blue',
  DIGITAL_SERVICES: 'purple',
  MGNREGA: 'orange',
  FARMER: 'green',
  SENIOR_CITIZEN: 'blue',
  STUDENT: 'purple',
  WOMEN: 'orange',
};

const SCHEME_CATEGORY_ICONS: Record<SchemeCategory, typeof LuSprout> = {
  AGRICULTURE: LuSprout,
  EDUCATION: LuGraduationCap,
  EMPLOYMENT: LuBriefcase,
  HOUSING: LuHouse,
  HEALTHCARE: LuHeartPulse,
  WOMEN_AND_CHILD: LuSparkles,
  PENSION: LuWallet,
  RURAL_DEVELOPMENT: LuBuilding2,
  DIGITAL_SERVICES: LuCpu,
  MGNREGA: LuPickaxe,
  FARMER: LuSprout,
  SENIOR_CITIZEN: LuHeartHandshake,
  STUDENT: LuGraduationCap,
  WOMEN: LuSparkles,
};

const SCHEME_CATEGORY_IMAGES: Record<SchemeCategory, string> = {
  AGRICULTURE: '/images/carousel/government-schemes.webp',
  FARMER: '/images/carousel/government-schemes.webp',
  HOUSING: '/images/carousel/development-works.webp',
  RURAL_DEVELOPMENT: '/images/carousel/development-works.webp',
  EMPLOYMENT: '/images/carousel/banner-5.jpeg',
  MGNREGA: '/images/carousel/development-works.webp',
  EDUCATION: '/images/carousel/banner-2.jpeg',
  STUDENT: '/images/carousel/banner-2.jpeg',
  HEALTHCARE: '/images/carousel/village-welcome.webp',
  WOMEN_AND_CHILD: '/images/carousel/banner-4.jpeg',
  WOMEN: '/images/carousel/banner-4.jpeg',
  PENSION: '/images/carousel/banner-1.jpeg',
  SENIOR_CITIZEN: '/images/carousel/banner-1.jpeg',
  DIGITAL_SERVICES: '/images/carousel/digital-services.webp',
};

const CARD_STYLE = {
  bg: '#FFFFFF',
  borderRadius: '12px',
  borderWidth: '1px',
  borderColor: '#E2E8F0',
  boxShadow: '0 2px 8px rgba(18, 54, 91, 0.04)',
} as const;

export function SchemeListView() {
  const locale = useLocale() as AppLocale;
  const tCommon = useTranslations('common');
  const tNav = useTranslations('navigation');
  const tSchemes = useTranslations('schemes');
  const tErrors = useTranslations('errors');

  const mocksReady = useMocksReady();
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search.trim(), 300);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedLevel, setSelectedLevel] = useState<'' | 'CENTRAL' | 'STATE'>('');
  const [deadlineOnly, setDeadlineOnly] = useState(false);
  const [page, setPage] = useState(1);

  const queryParams = {
    page,
    limit: 6,
    search: debouncedSearch || undefined,
    category: selectedCategory || undefined,
    level: selectedLevel || undefined,
    hasDeadline: deadlineOnly ? true : undefined,
  };

  const schemesQuery = useQuery({
    queryKey: QUERY_KEYS.public.schemes(queryParams),
    queryFn: () => schemeService.list(queryParams),
    enabled: mocksReady,
  });

  const items = schemesQuery.data?.data.items ?? [];
  const pagination = schemesQuery.data?.data.pagination;

  const chipOptions = [
    { value: '', label: tCommon('all') },
    ...PRIMARY_SCHEME_CATEGORIES.map((key) => ({
      value: key,
      label: SCHEME_CATEGORY_LABELS[key][locale],
    })),
  ];

  return (
    <Box w="full" bg="#FAF9F3">
      <CitizenPageHero
        title={tSchemes('title')}
        subtitle={
          locale === 'hi'
            ? 'किसान, महिला, छात्र, आवास, पेंशन और रोजगार से जुड़ी सरकारी योजनाओं की जानकारी देखें।'
            : 'Browse welfare schemes for farmers, women, students, housing, pension, and employment.'
        }
        icon={<LuAward size={24} strokeWidth={ICON_STROKE_WIDTH} />}
        iconBg="#FFF3E5"
        iconColor="#E87919"
        imageSrc="/images/carousel/government-schemes.webp"
        imageConfig={{
          objectFit: 'cover',
          objectPosition: 'center top',
        }}
        imageAlt={
          locale === 'hi'
            ? 'सरकारी कल्याण योजनाएँ दृश्य'
            : 'Government welfare schemes illustration'
        }
        breadcrumb={[
          { label: tNav('home'), href: ROUTES.CITIZEN.ROOT },
          { label: tSchemes('title') },
        ]}
      />

      <ResponsiveContainer py={{ base: 4, md: 5 }}>
        <Stack gap="5">
          <Box {...CARD_STYLE} p={{ base: '4', md: '5' }}>
            <Stack gap="4">
              <Flex
                direction={{ base: 'column', md: 'row' }}
                justifyContent="space-between"
                alignItems={{ base: 'stretch', md: 'center' }}
                gap="3"
              >
                <Box flex="1">
                  <SearchBar
                    label={tCommon('search')}
                    placeholder={
                      locale === 'hi'
                        ? 'योजना का नाम या श्रेणी खोजें...'
                        : 'Search scheme name or category...'
                    }
                    value={search}
                    onChange={(next) => {
                      setSearch(next);
                      setPage(1);
                    }}
                  />
                </Box>

                <SwitchField
                  name="deadlineOnly"
                  label={tSchemes('deadlineLabel')}
                  checked={deadlineOnly}
                  onCheckedChange={(checked: boolean) => {
                    setDeadlineOnly(checked);
                    setPage(1);
                  }}
                />
              </Flex>

              <HStack gap="2" flexWrap="wrap">
                {(
                  [
                    { id: '', hi: 'केंद्र व राज्य सभी', en: 'Central & State (All)' },
                    { id: 'CENTRAL', hi: 'केंद्र सरकार', en: 'Central Govt' },
                    { id: 'STATE', hi: 'राज्य सरकार', en: 'State Govt' },
                  ] as const
                ).map((lvl) => (
                  <chakra.button
                    key={lvl.id || 'all-levels'}
                    type="button"
                    onClick={() => {
                      setSelectedLevel(lvl.id);
                      setPage(1);
                    }}
                    px="3.5"
                    py="1.5"
                    borderRadius="full"
                    borderWidth="1px"
                    borderColor={selectedLevel === lvl.id ? '#12365B' : '#E2E8F0'}
                    bg={selectedLevel === lvl.id ? '#12365B' : '#FFFFFF'}
                    color={selectedLevel === lvl.id ? '#FFFFFF' : '#12365B'}
                    fontSize="0.75rem"
                    fontWeight="700"
                    cursor="pointer"
                    transition="all 150ms ease"
                    _hover={{
                      bg: selectedLevel === lvl.id ? '#0D2946' : '#EAF2F8',
                    }}
                  >
                    {lvl[locale]}
                  </chakra.button>
                ))}
              </HStack>

              <CategoryFilterChips
                ariaLabel={locale === 'hi' ? 'योजना श्रेणियाँ' : 'Scheme categories'}
                options={chipOptions}
                selectedValue={selectedCategory}
                onSelect={(val) => {
                  setSelectedCategory(val);
                  setPage(1);
                }}
              />
            </Stack>
          </Box>

          {!mocksReady || schemesQuery.isLoading ? (
            <CardSkeleton count={3} />
          ) : schemesQuery.isError ? (
            <ErrorState
              title={tErrors('genericTitle')}
              description={tErrors('genericDescription')}
              retryLabel={tCommon('retry')}
              onRetry={() => void schemesQuery.refetch()}
            />
          ) : items.length === 0 ? (
            <EmptyState title={tSchemes('noSchemes')} />
          ) : (
            <Stack gap="5">
              <SimpleGrid columns={{ base: 1, lg: 2 }} gap="4">
                {items.map((scheme) => {
                  const pillStyle = CITIZEN_PASTEL_BADGES[SCHEME_TONE[scheme.category]];
                  const CategoryIcon = SCHEME_CATEGORY_ICONS[scheme.category];
                  const imageSrc =
                    SCHEME_CATEGORY_IMAGES[scheme.category] ??
                    '/images/carousel/government-schemes.webp';

                  return (
                    <Box
                      key={scheme.id}
                      {...CARD_STYLE}
                      overflow="hidden"
                      transition="border-color 160ms ease, box-shadow 160ms ease"
                      _hover={{
                        borderColor: '#E87919',
                        boxShadow: '0 8px 20px rgba(18, 54, 91, 0.08)',
                      }}
                    >
                      <Grid
                        templateColumns={{ base: '1fr', sm: '1fr 1.55fr' }}
                        h="full"
                        alignItems="stretch"
                      >
                        {/* Left: Relevant Category Image */}
                        <Box
                          bg="#FAF9F3"
                          borderBottomWidth={{ base: '1px', sm: '0' }}
                          borderRightWidth={{ base: '0', sm: '1px' }}
                          borderColor="#E2E8F0"
                          minH={{ base: '140px', sm: '100%' }}
                          overflow="hidden"
                        >
                          <chakra.img
                            src={imageSrc}
                            alt={scheme.title[locale]}
                            w="100%"
                            h="100%"
                            objectFit="cover"
                            objectPosition="center"
                            loading="lazy"
                            decoding="async"
                          />
                        </Box>

                        {/* Right: Scheme Details */}
                        <Flex direction="column" justifyContent="space-between" gap="3" p="4">
                          <Stack gap="2">
                            <HStack justifyContent="space-between" flexWrap="wrap" gap="2">
                              <HStack gap="1.5" alignItems="center">
                                <Flex
                                  w="28px"
                                  h="28px"
                                  borderRadius="8px"
                                  bg={pillStyle.bg}
                                  color={pillStyle.color}
                                  alignItems="center"
                                  justifyContent="center"
                                  aria-hidden="true"
                                >
                                  <CategoryIcon size={15} strokeWidth={ICON_STROKE_WIDTH} />
                                </Flex>
                                <Badge
                                  bg={pillStyle.bg}
                                  color={pillStyle.color}
                                  size="sm"
                                  borderRadius="full"
                                  px="2.5"
                                >
                                  {SCHEME_CATEGORY_LABELS[scheme.category][locale]}
                                </Badge>
                              </HStack>

                              <Text fontSize="0.72rem" color="#667085">
                                {scheme.lastVerifiedAt
                                  ? `${locale === 'hi' ? 'सत्यापित:' : 'Verified:'} ${formatDate(scheme.lastVerifiedAt, { locale })}`
                                  : scheme.deadline
                                    ? `${tSchemes('deadlineLabel')}: ${formatDate(scheme.deadline, { locale })}`
                                    : scheme.department[locale]}
                              </Text>
                            </HStack>

                            <Text
                              as="h3"
                              fontSize="1rem"
                              fontWeight="700"
                              color="#12365B"
                              lineHeight="1.35"
                            >
                              {scheme.title[locale]}
                            </Text>

                            <Text fontSize="0.8125rem" color="#475569" lineHeight="1.5">
                              {scheme.summary[locale]}
                            </Text>

                            <Text
                              fontSize="0.75rem"
                              fontWeight="700"
                              color="#9A4205"
                              bg="#FFF3E5"
                              borderWidth="1px"
                              borderColor="#F5D0AD"
                              px="2.5"
                              py="0.5"
                              borderRadius="full"
                              alignSelf="flex-start"
                            >
                              {scheme.benefitSummary[locale]}
                            </Text>
                          </Stack>

                          <Box pt="2" borderTopWidth="1px" borderColor="#E2E8F0">
                            <Box
                              asChild
                              display="inline-flex"
                              alignItems="center"
                              gap="1.5"
                              fontSize="0.8125rem"
                              fontWeight="700"
                              color="#12365B"
                              textDecoration="none"
                              _hover={{ color: '#E87919', textDecoration: 'underline' }}
                            >
                              <Link to={ROUTES.CITIZEN.SCHEME_DETAIL(scheme.id)}>
                                <span>{tCommon('readMore')}</span>
                                <LuArrowRight
                                  size={14}
                                  strokeWidth={ICON_STROKE_WIDTH}
                                  aria-hidden="true"
                                />
                              </Link>
                            </Box>
                          </Box>
                        </Flex>
                      </Grid>
                    </Box>
                  );
                })}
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

          {/* Bottom Informational Strip */}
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
              {tSchemes('demoWarning')}
            </Text>
          </HStack>
        </Stack>
      </ResponsiveContainer>
    </Box>
  );
}
