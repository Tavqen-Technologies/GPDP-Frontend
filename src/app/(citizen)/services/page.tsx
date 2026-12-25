'use client';

import { Badge, Box, HStack, SimpleGrid, Stack, Text } from '@chakra-ui/react';
import { ArrowRight, Grid3x3 } from 'lucide-react';
import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';
import { useMemo, useState } from 'react';
import { BaseCard } from '@/components/cards/base-card';
import { KPIIcon } from '@/components/common/KPIIcon';
import { PageHero } from '@/components/common/PageHero';
import { ResponsiveContainer } from '@/components/common/responsive-container';
import { SearchBar } from '@/components/data-display/search-bar';
import { EmptyState } from '@/components/feedback/empty-state';
import { AppButton } from '@/components/ui/button';
import {
  ALL_CITIZEN_SERVICES,
  CITIZEN_SERVICE_CATEGORIES,
  type CitizenServiceCategoryId,
} from '@/config/citizen-services.config';
import { ROUTES } from '@/config/routes.config';
import { CitizenLoginModal } from '@/features/auth';
import { useCitizenAuthGuard } from '@/hooks';
import { ICON_STROKE_WIDTH } from '@/theme';
import type { AppLocale } from '@/types';

export default function AllCitizenServicesPage() {
  const locale = useLocale() as AppLocale;
  const tCommon = useTranslations('common');
  const tNav = useTranslations('navigation');
  const { isAuthenticated, requireAuth, modalProps } = useCitizenAuthGuard();

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'' | CitizenServiceCategoryId>('');

  const filteredServices = useMemo(() => {
    const q = search.trim().toLowerCase();
    return ALL_CITIZEN_SERVICES.filter((srv) => {
      if (selectedCategory && srv.category !== selectedCategory) return false;
      if (!q) return true;
      return `${srv.title.hi} ${srv.title.en} ${srv.description.hi} ${srv.description.en}`
        .toLowerCase()
        .includes(q);
    });
  }, [search, selectedCategory]);

  return (
    <ResponsiveContainer>
      <Stack gap="5">
        <PageHero
          title={locale === 'hi' ? 'सभी नागरिक सेवाएं' : 'All Citizen Services'}
          subtitle={
            locale === 'hi'
              ? 'ग्राम पंचायत की सभी डिजिटल सेवाएं, अभिलेख और सुविधाएं एक ही निर्देशिका में।'
              : 'All Gram Panchayat digital services, transparency records, and citizen tools in one organized directory.'
          }
          iconKey="localServices"
          gradient="linear-gradient(120deg, #E4F3FF, #EDE9FE, #F6FAFD)"
          breadcrumb={[
            { label: tNav('home'), href: ROUTES.CITIZEN.ROOT },
            { label: locale === 'hi' ? 'सभी सेवाएं' : 'All Services' },
          ]}
        />

        <BaseCard>
          <Stack gap="3">
            <SearchBar
              label={locale === 'hi' ? 'सेवा खोजें' : 'Search Services'}
              placeholder={
                locale === 'hi'
                  ? 'शिकायत, योजना, ग्राम सभा, दस्तावेज़ खोजें...'
                  : 'Search complaints, schemes, notices, records...'
              }
              value={search}
              onChange={setSearch}
            />

            <HStack gap="2" flexWrap="wrap">
              <AppButton
                size="sm"
                variant={selectedCategory === '' ? 'primary' : 'outline'}
                startIcon={<Grid3x3 size={14} />}
                onClick={() => setSelectedCategory('')}
              >
                {tCommon('all')}
              </AppButton>
              {CITIZEN_SERVICE_CATEGORIES.map((cat) => (
                <AppButton
                  key={cat.id}
                  size="sm"
                  variant={selectedCategory === cat.id ? 'primary' : 'outline'}
                  onClick={() => setSelectedCategory(cat.id)}
                >
                  {cat.code}. {cat.label[locale]}
                </AppButton>
              ))}
            </HStack>
          </Stack>
        </BaseCard>

        {filteredServices.length === 0 ? (
          <EmptyState
            title={
              locale === 'hi'
                ? 'खोज से मेल खाने वाली कोई सेवा नहीं मिली।'
                : 'No services match your search.'
            }
          />
        ) : (
          <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} gap="4">
            {filteredServices.map((srv) => {
              const catMeta = CITIZEN_SERVICE_CATEGORIES.find((c) => c.id === srv.category);
              return (
                <BaseCard key={srv.id}>
                  <Stack gap="3" h="full" justifyContent="space-between">
                    <Stack gap="2.5">
                      <HStack justifyContent="space-between" alignItems="flex-start" gap="2">
                        <KPIIcon iconKey={srv.iconKey} size={46} iconSize={24} />
                        {catMeta ? (
                          <Badge bg="#E4F3FF" color="#075A95" borderRadius="full" px="2.5" size="sm">
                            {catMeta.label[locale]}
                          </Badge>
                        ) : null}
                      </HStack>
                      <Text as="h3" fontSize="1.0625rem" fontWeight="700" color="#191D20">
                        {srv.title[locale]}
                      </Text>
                      <Text fontSize="0.875rem" color="#344553" lineHeight="1.55">
                        {srv.description[locale]}
                      </Text>
                    </Stack>

                    <Box
                      asChild
                      display="inline-flex"
                      alignItems="center"
                      gap="1.5"
                      fontSize="0.875rem"
                      fontWeight="700"
                      color="#075A95"
                      textDecoration="none"
                      _hover={{ textDecoration: 'underline', color: '#064979' }}
                    >
                      <Link
                        href={srv.href}
                        onClick={(e) => {
                          if (srv.requiresAuth && !isAuthenticated) {
                            e.preventDefault();
                            requireAuth(srv.href, srv.title[locale]);
                          }
                        }}
                      >
                        <span>{locale === 'hi' ? 'सेवा खोलें' : 'Open Service'}</span>
                        <ArrowRight size={14} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
                      </Link>
                    </Box>
                  </Stack>
                </BaseCard>
              );
            })}
          </SimpleGrid>
        )}
      </Stack>

      <CitizenLoginModal {...modalProps} />
    </ResponsiveContainer>
  );
}
