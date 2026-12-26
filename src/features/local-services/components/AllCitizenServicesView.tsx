import { Badge, Box, Flex, HStack, SimpleGrid, Stack, Text } from '@chakra-ui/react';
import { useMemo, useState } from 'react';
import { LuArrowRight, LuGrid3X3, LuLayoutGrid } from 'react-icons/lu';
import { Link } from 'react-router-dom';
import { CategoryFilterChips } from '@/components/common/CategoryFilterChips';
import { CitizenPageHero } from '@/components/common/CitizenPageHero';
import { KPIIcon } from '@/components/common/KPIIcon';
import { ResponsiveContainer } from '@/components/common/responsive-container';
import { SearchBar } from '@/components/data-display/search-bar';
import { EmptyState } from '@/components/feedback/empty-state';
import {
  ALL_CITIZEN_SERVICES,
  CITIZEN_SERVICE_CATEGORIES,
  type CitizenServiceCategoryId,
} from '@/config/citizen-services.config';
import { ROUTES } from '@/config/routes.config';
import { CitizenLoginModal } from '@/features/auth';
import { useCitizenAuthGuard } from '@/hooks';
import { useLocale, useTranslations } from '@/i18n/I18nContext';
import { ICON_STROKE_WIDTH } from '@/theme';

const CARD_STYLE = {
  bg: '#FFFFFF',
  borderRadius: '12px',
  borderWidth: '1px',
  borderColor: '#E2E8F0',
  boxShadow: '0 2px 8px rgba(18, 54, 91, 0.04)',
} as const;

export function AllCitizenServicesView() {
  const locale = useLocale();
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

  const chipOptions = [
    {
      value: '',
      label: tCommon('all'),
      icon: <LuGrid3X3 size={14} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />,
    },
    ...CITIZEN_SERVICE_CATEGORIES.map((cat) => ({
      value: cat.id,
      label: `${cat.code}. ${cat.label[locale]}`,
    })),
  ];

  return (
    <Box w="full" bg="#FAF9F3">
      <CitizenPageHero
        title={locale === 'hi' ? 'सभी नागरिक सेवाएँ' : 'All Citizen Services'}
        subtitle={
          locale === 'hi'
            ? 'ग्राम पंचायत की सभी डिजिटल सेवाएं, अभिलेख और नागरिक सुविधाएं एक ही व्यवस्थित निर्देशिका में।'
            : 'All Gram Panchayat digital services, transparency records, and citizen tools in one organized directory.'
        }
        icon={<LuLayoutGrid size={54} strokeWidth={ICON_STROKE_WIDTH} />}
        iconBg="#EAF2F8"
        iconColor="#12365B"
        imageSrc="/images/carousel/digital-services.webp"
        imageConfig={{
          objectFit: 'cover',
          objectPosition: 'right top',
        }}
        imageAlt={
          locale === 'hi'
            ? 'डिजिटल नागरिक सेवा केंद्र दृश्य'
            : 'Digital Gram Panchayat citizen services illustration dgf'
        }
        breadcrumb={[
          { label: tNav('home'), href: ROUTES.CITIZEN.ROOT },
          { label: locale === 'hi' ? 'सभी सेवाएँ' : 'All Services' },
        ]}
        actions={
          <Badge
            bg="#E9F5EC"
            color="#27833B"
            borderWidth="1px"
            borderColor="#C6E6CE"
            borderRadius="full"
            px="3.5"
            py="1"
            fontWeight="700"
          >
            {locale === 'hi'
              ? `${ALL_CITIZEN_SERVICES.length} उपलब्ध सेवाएँ`
              : `${ALL_CITIZEN_SERVICES.length} Available Services`}
          </Badge>
        }
      />

      <ResponsiveContainer py={{ base: 4, md: 5 }}>
        <Stack gap="5">
          <Box {...CARD_STYLE} p={{ base: '4', md: '5' }}>
            <Stack gap="3.5">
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

              <CategoryFilterChips
                ariaLabel={locale === 'hi' ? 'सेवा श्रेणियाँ' : 'Service categories'}
                options={chipOptions}
                selectedValue={selectedCategory}
                onSelect={(val) => setSelectedCategory(val as '' | CitizenServiceCategoryId)}
              />
            </Stack>
          </Box>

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
                  <Flex
                    key={srv.id}
                    {...CARD_STYLE}
                    direction="column"
                    justifyContent="space-between"
                    gap="4"
                    p={{ base: '4', md: '5' }}
                    h="full"
                    transition="border-color 160ms ease, box-shadow 160ms ease, transform 160ms ease"
                    _hover={{
                      borderColor: '#E87919',
                      boxShadow: '0 8px 20px rgba(18, 54, 91, 0.08)',
                      transform: 'translateY(-2px)',
                    }}
                  >
                    <Stack gap="3">
                      <HStack justifyContent="space-between" alignItems="flex-start" gap="2">
                        <KPIIcon iconKey={srv.iconKey} size={46} iconSize={24} />
                        {catMeta ? (
                          <Badge
                            bg="#EAF2F8"
                            color="#12365B"
                            borderRadius="full"
                            px="2.5"
                            py="0.5"
                            fontSize="0.7rem"
                            fontWeight="700"
                          >
                            {catMeta.label[locale]}
                          </Badge>
                        ) : null}
                      </HStack>

                      <Stack gap="1">
                        <Text as="h3" fontSize="1.03125rem" fontWeight="700" color="#12365B">
                          {srv.title[locale]}
                        </Text>
                        <Text fontSize="0.84375rem" color="#475569" lineHeight="1.55">
                          {srv.description[locale]}
                        </Text>
                      </Stack>
                    </Stack>

                    <Box
                      pt="3"
                      borderTopWidth="1px"
                      borderColor="#E2E8F0"
                    >
                      <Box
                        asChild
                        display="inline-flex"
                        alignItems="center"
                        gap="1.5"
                        fontSize="0.84375rem"
                        fontWeight="700"
                        color="#12365B"
                        textDecoration="none"
                        _hover={{ color: '#E87919', textDecoration: 'underline' }}
                      >
                        <Link
                          to={srv.href}
                          onClick={(e) => {
                            if (srv.requiresAuth && !isAuthenticated) {
                              e.preventDefault();
                              requireAuth(srv.href, srv.title[locale]);
                            }
                          }}
                        >
                          <span>{locale === 'hi' ? 'सेवा खोलें' : 'Open Service'}</span>
                          <LuArrowRight size={14} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
                        </Link>
                      </Box>
                    </Box>
                  </Flex>
                );
              })}
            </SimpleGrid>
          )}
        </Stack>
      </ResponsiveContainer>

      <CitizenLoginModal {...modalProps} />
    </Box >
  );
}
