import { Badge, Flex, HStack, SimpleGrid, Stack, Text } from '@chakra-ui/react';
import { useQuery } from '@tanstack/react-query';
import { LuClock, LuMapPin, LuNavigation, LuPhone } from 'react-icons/lu';
import { useLocale, useTranslations } from '@/i18n/I18nContext';
import { useState } from 'react';
import { BaseCard } from '@/components/cards/base-card';
import { PageHero } from '@/components/common/PageHero';
import { ResponsiveContainer } from '@/components/common/responsive-container';
import { Pagination } from '@/components/data-display/pagination';
import { SearchBar } from '@/components/data-display/search-bar';
import { EmptyState } from '@/components/feedback/empty-state';
import { ErrorState } from '@/components/feedback/error-state';
import { CardSkeleton } from '@/components/feedback/skeletons';
import { AppButton, AppLinkButton } from '@/components/ui/button';
import { FACILITY_CATEGORY_LABELS } from '@/constants/citizen.constants';
import { ROUTES } from '@/config/routes.config';
import { useDebounce } from '@/hooks';
import { QUERY_KEYS } from '@/lib/query-keys';
import { useMocksReady } from '@/mocks/MockProvider';
import type { AppLocale, PublicFacilityCategory } from '@/types';
import { facilitiesService } from '../services/facilities.service';

export function FacilitiesDirectoryView() {
  const locale = useLocale() as AppLocale;
  const tCommon = useTranslations('common');
  const tNav = useTranslations('navigation');
  const tErrors = useTranslations('errors');

  const mocksReady = useMocksReady();
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search.trim(), 250);
  const [selectedCategory, setSelectedCategory] = useState<'' | PublicFacilityCategory>('');
  const [page, setPage] = useState(1);

  const queryParams = {
    page,
    limit: 6,
    search: debouncedSearch || undefined,
    category: selectedCategory || undefined,
  };

  const facilitiesQuery = useQuery({
    queryKey: QUERY_KEYS.public.facilities(queryParams),
    queryFn: () => facilitiesService.list(queryParams),
    enabled: mocksReady,
  });

  const items = facilitiesQuery.data?.data.items ?? [];
  const pagination = facilitiesQuery.data?.data.pagination;
  const categories = Object.keys(FACILITY_CATEGORY_LABELS) as PublicFacilityCategory[];

  return (
    <ResponsiveContainer>
      <Stack gap="5">
        <PageHero
          title={locale === 'hi' ? 'सार्वजनिक सुविधाएं एवं आपातकालीन संपर्क' : 'Facilities & Contacts'}
          subtitle={
            locale === 'hi'
              ? 'पंचायत कार्यालय, विद्यालय, स्वास्थ्य केंद्र, आंगनवाड़ी, जल, बिजली और आपातकालीन संपर्क निर्देशिका।'
              : 'Public directory of Panchayat office, schools, healthcare, Anganwadi, utilities, and emergency contacts.'
          }
          iconKey="facilities"
          gradient="linear-gradient(120deg, #E4F3FF, #DCFCE7, #F6FAFD)"
          breadcrumb={[
            { label: tNav('home'), href: ROUTES.CITIZEN.ROOT },
            { label: locale === 'hi' ? 'सार्वजनिक सुविधाएं व संपर्क' : 'Facilities & Contacts' },
          ]}
        />

        <BaseCard>
          <Stack gap="3.5">
            <SearchBar
              label={tCommon('search')}
              placeholder={
                locale === 'hi'
                  ? 'सुविधा का नाम, पता या संपर्क खोजें...'
                  : 'Search facility name, location, or service...'
              }
              value={search}
              onChange={(next) => {
                setSearch(next);
                setPage(1);
              }}
            />
            <HStack gap="2" flexWrap="wrap">
              <AppButton
                size="sm"
                variant={selectedCategory === '' ? 'primary' : 'outline'}
                onClick={() => {
                  setSelectedCategory('');
                  setPage(1);
                }}
              >
                {tCommon('all')}
              </AppButton>
              {categories.map((cat) => (
                <AppButton
                  key={cat}
                  size="sm"
                  variant={selectedCategory === cat ? 'primary' : 'outline'}
                  onClick={() => {
                    setSelectedCategory(cat);
                    setPage(1);
                  }}
                >
                  {FACILITY_CATEGORY_LABELS[cat][locale]}
                </AppButton>
              ))}
            </HStack>
          </Stack>
        </BaseCard>

        {!mocksReady || facilitiesQuery.isLoading ? (
          <CardSkeleton count={3} />
        ) : facilitiesQuery.isError ? (
          <ErrorState
            title={tErrors('genericTitle')}
            description={tErrors('genericDescription')}
            retryLabel={tCommon('retry')}
            onRetry={() => void facilitiesQuery.refetch()}
          />
        ) : items.length === 0 ? (
          <EmptyState title={tCommon('noData')} />
        ) : (
          <Stack gap="4">
            <SimpleGrid columns={{ base: 1, md: 2 }} gap="4">
              {items.map((fac) => (
                <BaseCard key={fac.id}>
                  <Stack gap="3" h="full" justifyContent="space-between">
                    <Stack gap="2">
                      <Flex justifyContent="space-between" flexWrap="wrap" gap="2">
                        <Badge bg="#E4F3FF" color="#075A95">
                          {FACILITY_CATEGORY_LABELS[fac.category][locale]}
                        </Badge>
                        {fac.wardNumber ? (
                          <Badge bg="#F1F5F9" color="#475569">
                            {tCommon('ward')} {fac.wardNumber}
                          </Badge>
                        ) : null}
                      </Flex>

                      <Text as="h3" textStyle="heading4">
                        {fac.name[locale]}
                      </Text>

                      <HStack gap="2" alignItems="flex-start">
                        <LuMapPin size={15} color="#566779" style={{ marginTop: '2px', flexShrink: 0 }} />
                        <Text textStyle="bodySmall" color="fg.muted">
                          {fac.address[locale]}
                        </Text>
                      </HStack>

                      {fac.hours ? (
                        <HStack gap="2">
                          <LuClock size={15} color="#566779" />
                          <Text textStyle="caption" color="fg.muted">
                            {fac.hours}
                          </Text>
                        </HStack>
                      ) : null}
                    </Stack>

                    <HStack gap="2.5" pt="2" flexWrap="wrap">
                      {fac.phone ? (
                        <AppLinkButton
                          href={`tel:${fac.phone}`}
                          external
                          size="sm"
                          variant="primary"
                          startIcon={<LuPhone size={14} />}
                        >
                          {locale === 'hi' ? `कॉल करें (${fac.phone})` : `Call (${fac.phone})`}
                        </AppLinkButton>
                      ) : null}
                      {fac.coordinates ? (
                        <AppLinkButton
                          href={`https://www.openstreetmap.org/?mlat=${fac.coordinates.lat}&mlon=${fac.coordinates.lng}#map=16/${fac.coordinates.lat}/${fac.coordinates.lng}`}
                          external
                          size="sm"
                          variant="outline"
                          startIcon={<LuNavigation size={14} />}
                        >
                          {locale === 'hi' ? 'दिशा-निर्देश' : 'Directions'}
                        </AppLinkButton>
                      ) : null}
                    </HStack>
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
