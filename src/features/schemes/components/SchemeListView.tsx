'use client';

import { Badge, Box, chakra, Flex, HStack, SimpleGrid, Stack, Text } from '@chakra-ui/react';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowRight,
  Briefcase,
  GraduationCap,
  HeartHandshake,
  Home,
  Info,
  Sparkles,
  Sprout,
  Wallet,
} from 'lucide-react';
import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';
import { BaseCard } from '@/components/cards/base-card';
import { PageHero } from '@/components/common/PageHero';
import { SchemesBenefitsIllustration } from '@/components/common/ModuleIllustrations';
import { ResponsiveContainer } from '@/components/common/responsive-container';
import { Pagination } from '@/components/data-display/pagination';
import { SearchBar } from '@/components/data-display/search-bar';
import { EmptyState } from '@/components/feedback/empty-state';
import { ErrorState } from '@/components/feedback/error-state';
import { CardSkeleton } from '@/components/feedback/skeletons';
import { SwitchField } from '@/components/forms/switch-field';
import { SCHEME_CATEGORY_LABELS } from '@/constants/citizen.constants';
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
  FARMER: 'green',
  HOUSING: 'green',
  PENSION: 'blue',
  SENIOR_CITIZEN: 'blue',
  STUDENT: 'purple',
  WOMEN: 'orange',
  EMPLOYMENT: 'blue',
};

const SCHEME_CATEGORY_ICONS: Record<SchemeCategory, typeof Sprout> = {
  FARMER: Sprout,
  HOUSING: Home,
  PENSION: Wallet,
  SENIOR_CITIZEN: HeartHandshake,
  STUDENT: GraduationCap,
  WOMEN: Sparkles,
  EMPLOYMENT: Briefcase,
};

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
  const [deadlineOnly, setDeadlineOnly] = useState(false);
  const [page, setPage] = useState(1);

  const queryParams = {
    page,
    limit: 6,
    search: debouncedSearch || undefined,
    category: selectedCategory || undefined,
    hasDeadline: deadlineOnly ? true : undefined,
  };

  const schemesQuery = useQuery({
    queryKey: QUERY_KEYS.public.schemes(queryParams),
    queryFn: () => schemeService.list(queryParams),
    enabled: mocksReady,
  });

  const items = schemesQuery.data?.data.items ?? [];
  const pagination = schemesQuery.data?.data.pagination;
  const categoryKeys = Object.keys(SCHEME_CATEGORY_LABELS) as SchemeCategory[];

  return (
    <ResponsiveContainer>
      <Stack gap="5">
        <PageHero
          title={tSchemes('title')}
          subtitle={
            locale === 'hi'
              ? 'किसान, महिला, छात्र, आवास, पेंशन और रोजगार से जुड़ी सरकारी योजनाओं की जानकारी देखें।'
              : 'Browse welfare schemes for farmers, women, students, housing, pension, and employment.'
          }
          iconKey="schemes"
          gradient="linear-gradient(120deg, #DDF3FF, #E0E7FF, #EDF6FF)"
          illustration={<SchemesBenefitsIllustration />}
          breadcrumb={[
            { label: tNav('home'), href: ROUTES.CITIZEN.ROOT },
            { label: tSchemes('title') },
          ]}
        />

        <BaseCard>
          <Stack gap="3.5">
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
              <chakra.button
                type="button"
                aria-pressed={selectedCategory === ''}
                onClick={() => {
                  setSelectedCategory('');
                  setPage(1);
                }}
                px="3"
                py="1.5"
                minH="9"
                borderRadius="12px"
                borderWidth="1px"
                borderColor={selectedCategory === '' ? '#5288E8' : '#D7E1EB'}
                bg={selectedCategory === '' ? '#DFE8FF' : '#FFFFFF'}
                color={selectedCategory === '' ? '#174D88' : '#344553'}
                fontSize="sm"
                fontWeight="semibold"
                _hover={{
                  bg: selectedCategory === '' ? '#DFE8FF' : '#F6FAFD',
                  color: selectedCategory === '' ? '#174D88' : '#075A95',
                }}
              >
                {tCommon('all')}
              </chakra.button>

              {categoryKeys.map((key) => {
                const active = selectedCategory === key;
                return (
                  <chakra.button
                    key={key}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setSelectedCategory(key);
                      setPage(1);
                    }}
                    px="3"
                    py="1.5"
                    minH="9"
                    borderRadius="12px"
                    borderWidth="1px"
                    borderColor={active ? '#5288E8' : '#D7E1EB'}
                    bg={active ? '#DFE8FF' : '#FFFFFF'}
                    color={active ? '#174D88' : '#344553'}
                    fontSize="sm"
                    fontWeight="medium"
                    _hover={{
                      bg: active ? '#DFE8FF' : '#F6FAFD',
                      color: active ? '#174D88' : '#075A95',
                    }}
                  >
                    {SCHEME_CATEGORY_LABELS[key][locale]}
                  </chakra.button>
                );
              })}
            </HStack>
          </Stack>
        </BaseCard>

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
          <Stack gap="4">
            <SimpleGrid columns={{ base: 1, md: 2 }} gap="4">
              {items.map((scheme) => {
                const pillStyle = CITIZEN_PASTEL_BADGES[SCHEME_TONE[scheme.category]];
                const CategoryIcon = SCHEME_CATEGORY_ICONS[scheme.category];
                return (
                  <BaseCard key={scheme.id}>
                    <Stack gap="3" h="full" justifyContent="space-between">
                      <Stack gap="2">
                        <HStack justifyContent="space-between" flexWrap="wrap" gap="2">
                          <HStack gap="2" alignItems="center">
                            <Flex
                              w="8"
                              h="8"
                              borderRadius="10px"
                              bg={pillStyle.bg}
                              color={pillStyle.color}
                              alignItems="center"
                              justifyContent="center"
                              aria-hidden="true"
                            >
                              <CategoryIcon size={16} strokeWidth={ICON_STROKE_WIDTH} />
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

                          <Text textStyle="caption" color="fg.muted">
                            {scheme.deadline
                              ? `${tSchemes('deadlineLabel')}: ${formatDate(scheme.deadline, { locale })}`
                              : scheme.department[locale]}
                          </Text>
                        </HStack>

                        <Text as="h3" textStyle="heading4">
                          {scheme.title[locale]}
                        </Text>
                        <Text textStyle="bodySmall" color="fg.muted">
                          {scheme.summary[locale]}
                        </Text>
                        <Text
                          textStyle="caption"
                          fontWeight="semibold"
                          color="citizen.pastelOrangeFg"
                          bg="citizen.pastelOrangeBg"
                          px="2.5"
                          py="0.5"
                          borderRadius="sm"
                          alignSelf="flex-start"
                        >
                          {scheme.benefitSummary[locale]}
                        </Text>
                      </Stack>

                      <Box
                        asChild
                        display="inline-flex"
                        alignItems="center"
                        gap="1"
                        fontSize="sm"
                        fontWeight="semibold"
                        color="action.primary"
                        textDecoration="none"
                        pt="1"
                        _hover={{ textDecoration: 'underline' }}
                      >
                        <Link href={ROUTES.CITIZEN.SCHEME_DETAIL(scheme.id)}>
                          <span>{tCommon('readMore')}</span>
                          <ArrowRight
                            size={14}
                            strokeWidth={ICON_STROKE_WIDTH}
                            aria-hidden="true"
                          />
                        </Link>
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

        {/* Bottom Informational Blue Strip (PDF Pages 07 & 20) */}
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
          <Info size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
          <Text fontSize="xs" fontWeight="medium">
            {tSchemes('demoWarning')}
          </Text>
        </HStack>
      </Stack>
    </ResponsiveContainer>
  );
}
