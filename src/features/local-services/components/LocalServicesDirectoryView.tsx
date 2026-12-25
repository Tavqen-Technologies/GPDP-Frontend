import { Badge, Box, Flex, HStack, SimpleGrid, Stack, Text } from '@chakra-ui/react';
import { useQuery } from '@tanstack/react-query';
import { LuBriefcase, LuClock, LuConstruction, LuHammer, LuMapPin, LuPaintbrush, LuPhone, LuPill, LuSettings, LuShoppingBag, LuSprout, LuTractor, LuWrench, LuZap } from 'react-icons/lu';
import { useLocale, useTranslations } from '@/i18n/I18nContext';
import { useState } from 'react';
import { BaseCard } from '@/components/cards/base-card';
import { PageHero } from '@/components/common/PageHero';
import { ResponsiveContainer } from '@/components/common/responsive-container';
import { FilterBar, type FilterValues } from '@/components/data-display/filter-bar';
import { Pagination } from '@/components/data-display/pagination';
import { SearchBar } from '@/components/data-display/search-bar';
import { StatusBadge } from '@/components/data-display/status-badge';
import { EmptyState } from '@/components/feedback/empty-state';
import { ErrorState } from '@/components/feedback/error-state';
import { CardSkeleton } from '@/components/feedback/skeletons';
import { SwitchField } from '@/components/forms/switch-field';
import { AppLinkButton } from '@/components/ui/button';
import { LOCAL_SERVICE_CATEGORY_LABELS } from '@/constants/citizen.constants';
import { ROUTES } from '@/config/routes.config';
import { useDebounce } from '@/hooks';
import { QUERY_KEYS } from '@/lib/query-keys';
import { useMocksReady } from '@/mocks/MockProvider';
import { ICON_SIZES, ICON_STROKE_WIDTH } from '@/theme';
import type { AppLocale, LocalServiceCategory } from '@/types';
import { localServicesService } from '../services/local-services.service';

const SERVICE_CAT_META: Record<
  LocalServiceCategory,
  { icon: typeof LuZap; bg: string; fg: string }
> = {
  ELECTRICIAN: { icon: LuZap, bg: '#FEF9C3', fg: '#854D0E' },
  PLUMBER: { icon: LuWrench, bg: '#CFFAFE', fg: '#036985' },
  MECHANIC: { icon: LuSettings, bg: '#EDE9FE', fg: '#6D28D9' },
  CARPENTER: { icon: LuHammer, bg: '#FFF1DE', fg: '#924400' },
  PAINTER: { icon: LuPaintbrush, bg: '#FCE7F3', fg: '#BE185D' },
  MASON: { icon: LuConstruction, bg: '#FFEDD5', fg: '#C2410C' },
  GROCERY: { icon: LuShoppingBag, bg: '#CCFBF1', fg: '#0F766E' },
  MEDICAL: { icon: LuPill, bg: '#DCFCE7', fg: '#15803D' },
  AGRI_SERVICES: { icon: LuSprout, bg: '#E4F6EB', fg: '#19663D' },
  TRACTOR: { icon: LuTractor, bg: '#E4F3FF', fg: '#075A95' },
  REPAIR: { icon: LuWrench, bg: '#DBEAFE', fg: '#1D4ED8' },
  OTHER: { icon: LuBriefcase, bg: '#F1E8FF', fg: '#6838A2' },
};

const WARD_OPTIONS = (locale: AppLocale) =>
  Array.from({ length: 15 }, (_, index) => {
    const num = String(index + 1).padStart(2, '0');
    return { value: num, label: `${locale === 'hi' ? 'वार्ड' : 'Ward'} ${num}` };
  });

export function LocalServicesDirectoryView() {
  const locale = useLocale() as AppLocale;
  const tCommon = useTranslations('common');
  const tNav = useTranslations('navigation');
  const tSrv = useTranslations('localServices');
  const tErrors = useTranslations('errors');

  const mocksReady = useMocksReady();
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search.trim(), 300);
  const [filters, setFilters] = useState<FilterValues>({ category: '', ward: '' });
  const [availableOnly, setAvailableOnly] = useState(false);
  const [page, setPage] = useState(1);

  const queryParams = {
    page,
    limit: 6,
    search: debouncedSearch || undefined,
    category: filters.category || undefined,
    ward: filters.ward || undefined,
    availableOnly: availableOnly ? true : undefined,
  };

  const servicesQuery = useQuery({
    queryKey: QUERY_KEYS.public.services(queryParams),
    queryFn: () => localServicesService.list(queryParams),
    enabled: mocksReady,
  });

  const filterDefs = [
    {
      id: 'category',
      label: tCommon('category'),
      placeholder: tCommon('all'),
      options: (Object.keys(LOCAL_SERVICE_CATEGORY_LABELS) as LocalServiceCategory[]).map(
        (key) => ({
          value: key,
          label: LOCAL_SERVICE_CATEGORY_LABELS[key][locale],
        }),
      ),
    },
    {
      id: 'ward',
      label: tCommon('ward'),
      placeholder: tCommon('all'),
      options: WARD_OPTIONS(locale),
    },
  ];

  const approvedItems = (servicesQuery.data?.data.items ?? []).filter(
    (s) => s.verificationStatus === 'VERIFIED' || s.verificationStatus === 'APPROVED',
  );
  const items = approvedItems;
  const pagination = servicesQuery.data?.data.pagination;

  return (
    <ResponsiveContainer>
      <Stack gap="5">
        <PageHero
          title={tSrv('title')}
          subtitle={
            locale === 'hi'
              ? 'गाँव के विश्वसनीय इलेक्ट्रीशियन, प्लंबर, मैकेनिक, कृषि सेवाएं और स्थानीय दुकानें।'
              : 'Find trusted local electricians, plumbers, mechanics, agricultural & shop services.'
          }
          iconKey="localServices"
          gradient="linear-gradient(120deg, #DDF5FF, #DCEAFF, #F1F8FF)"
          breadcrumb={[
            { label: tNav('home'), href: ROUTES.CITIZEN.ROOT },
            { label: tSrv('title') },
          ]}
        />

        <BaseCard>
          <Stack gap="4">
            <SearchBar
              label={tCommon('search')}
              placeholder={
                locale === 'hi'
                  ? 'सेवा प्रदाता, इलेक्ट्रीशियन, प्लंबर या क्षेत्र खोजें...'
                  : 'Search electrician, plumber, area, or business...'
              }
              value={search}
              onChange={(next) => {
                setSearch(next);
                setPage(1);
              }}
            />

            <Flex
              direction={{ base: 'column', md: 'row' }}
              justifyContent="space-between"
              alignItems={{ base: 'flex-start', md: 'center' }}
              gap="3"
            >
              <FilterBar
                filters={filterDefs}
                values={filters}
                onChange={(id, val) => {
                  setFilters((prev) => ({ ...prev, [id]: val }));
                  setPage(1);
                }}
                onClearAll={() => {
                  setFilters({ category: '', ward: '' });
                  setAvailableOnly(false);
                  setSearch('');
                  setPage(1);
                }}
              />

              <SwitchField
                name="availableOnlySwitch"
                label={tSrv('onlyAvailableFilter')}
                checked={availableOnly}
                onCheckedChange={(checked: boolean) => {
                  setAvailableOnly(checked);
                  setPage(1);
                }}
              />
            </Flex>
          </Stack>
        </BaseCard>

        {!mocksReady || servicesQuery.isLoading ? (
          <CardSkeleton count={3} />
        ) : servicesQuery.isError ? (
          <ErrorState
            title={tErrors('genericTitle')}
            description={tErrors('genericDescription')}
            retryLabel={tCommon('retry')}
            onRetry={() => void servicesQuery.refetch()}
          />
        ) : items.length === 0 ? (
          <EmptyState title={tSrv('noServices')} />
        ) : (
          <Stack gap="4">
            <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} gap="4">
              {items.map((service) => {
                const catMeta = SERVICE_CAT_META[service.category];
                const CatIcon = catMeta.icon;
                return (
                <BaseCard key={service.id}>
                  <Stack gap="3" h="full" justifyContent="space-between">
                    <Stack gap="2">
                      <HStack justifyContent="space-between" flexWrap="wrap" gap="2">
                        <HStack gap="2" alignItems="center">
                          <Flex
                            w="8"
                            h="8"
                            borderRadius="10px"
                            bg={catMeta.bg}
                            color={catMeta.fg}
                            align="center"
                            justify="center"
                            flexShrink={0}
                            aria-hidden="true"
                          >
                            <CatIcon size={16} strokeWidth={ICON_STROKE_WIDTH} />
                          </Flex>
                          <Badge bg={catMeta.bg} color={catMeta.fg} variant="subtle" borderRadius="full" px="2.5">
                            {LOCAL_SERVICE_CATEGORY_LABELS[service.category][locale]}
                          </Badge>
                        </HStack>
                        <StatusBadge
                          variant={service.isAvailable ? 'success' : 'neutral'}
                          label={
                            service.isAvailable
                              ? tSrv('availableNow')
                              : tSrv('currentlyUnavailable')
                          }
                        />
                      </HStack>

                      <Badge bg="#E4F6EB" color="#19663D" alignSelf="flex-start" size="xs" borderRadius="full" px="2">
                        {locale === 'hi' ? 'सचिव द्वारा सत्यापित' : 'Sachiv Verified'}
                      </Badge>

                      <Text as="h3" textStyle="heading4">
                        {service.businessName}
                      </Text>
                      <Text textStyle="bodySmall" fontWeight="medium">
                        {service.ownerName}
                      </Text>
                      <Text textStyle="bodySmall" color="fg.muted">
                        {service.description[locale]}
                      </Text>

                      <HStack gap="1.5" color="fg.muted">
                        <LuMapPin
                          size={ICON_SIZES.sm}
                          strokeWidth={ICON_STROKE_WIDTH}
                          aria-hidden="true"
                        />
                        <Text textStyle="caption">
                          {tCommon('ward')} {service.wardNumber} • {service.area[locale]}
                        </Text>
                      </HStack>
                      <HStack gap="1.5" color="fg.muted">
                        <LuClock
                          size={ICON_SIZES.sm}
                          strokeWidth={ICON_STROKE_WIDTH}
                          aria-hidden="true"
                        />
                        <Text textStyle="caption">{service.businessHours}</Text>
                      </HStack>
                      <HStack gap="1.5">
                        <LuPhone
                          size={ICON_SIZES.sm}
                          strokeWidth={ICON_STROKE_WIDTH}
                          aria-hidden="true"
                        />
                        <Text textStyle="bodySmall" fontWeight="semibold">
                          {service.publicContact}
                        </Text>
                      </HStack>
                    </Stack>

                    <Box alignSelf="flex-start">
                      <AppLinkButton
                        href={ROUTES.CITIZEN.LOCAL_SERVICE_DETAIL(service.id)}
                        size="sm"
                        variant="primary"
                      >
                        {tCommon('readMore')}
                      </AppLinkButton>
                    </Box>
                  </Stack>
                </BaseCard>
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
      </Stack>
    </ResponsiveContainer>
  );
}
