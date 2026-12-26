import { Badge, Box, chakra, Flex, Grid, HStack, SimpleGrid, Stack, Text } from '@chakra-ui/react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { LuArrowRight, LuBookmark, LuMegaphone, LuPaperclip, LuShare2 } from 'react-icons/lu';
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
import { notify } from '@/components/feedback/toast';
import { DateField } from '@/components/forms/date-field';
import { AppTabs } from '@/components/navigation/tabs';
import { AppButton } from '@/components/ui/button';
import { NOTICE_CATEGORY_LABELS } from '@/constants/citizen.constants';
import { ROUTES } from '@/config/routes.config';
import { shareOrCopyLink } from '@/features/citizen-shared';
import { AnnouncementTickerBar } from '@/features/dashboard/components/AnnouncementTickerBar';
import { useDebounce } from '@/hooks';
import { QUERY_KEYS } from '@/lib/query-keys';
import { useMocksReady } from '@/mocks/MockProvider';
import { useAuthStore } from '@/store';
import { CITIZEN_PASTEL_BADGES, type CitizenPastelTone, ICON_STROKE_WIDTH } from '@/theme';
import type { AppLocale, Notice, NoticeCategory } from '@/types';
import { formatDate } from '@/utils/format-date';
import { noticeService } from '../services/notice.service';

const NOTICE_TONE: Record<NoticeCategory, CitizenPastelTone> = {
  ANNOUNCEMENT: 'red',
  GRAM_SABHA: 'orange',
  AGRICULTURE: 'orange',
  WATER_SUPPLY: 'blue',
  EDUCATION: 'purple',
  SCHEME: 'green',
  GENERAL: 'neutral',
};

const NOTICE_IMAGE_MAP: Record<NoticeCategory, string> = {
  ANNOUNCEMENT: '/images/carousel/banner-3.jpeg',
  GRAM_SABHA: '/images/carousel/gram-sabha.webp',
  AGRICULTURE: '/images/carousel/government-schemes.webp',
  WATER_SUPPLY: '/images/carousel/development-works.webp',
  EDUCATION: '/images/carousel/banner-2.jpeg',
  SCHEME: '/images/carousel/government-schemes.webp',
  GENERAL: '/images/carousel/digital-services.webp',
};

const CARD_STYLE = {
  bg: '#FFFFFF',
  borderRadius: '12px',
  borderWidth: '1px',
  borderColor: '#E2E8F0',
  boxShadow: '0 2px 8px rgba(18, 54, 91, 0.04)',
} as const;

export function NoticeListView() {
  const queryClient = useQueryClient();
  const locale = useLocale() as AppLocale;
  const tCommon = useTranslations('common');
  const tNav = useTranslations('navigation');
  const tNotices = useTranslations('notices');
  const tErrors = useTranslations('errors');

  const user = useAuthStore((state) => state.user);
  const mocksReady = useMocksReady();

  const [tab, setTab] = useState<'latest' | 'saved'>('latest');
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search.trim(), 300);
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [fromDate, setFromDate] = useState('');
  const [page, setPage] = useState(1);

  const queryParams = {
    page,
    limit: 6,
    search: debouncedSearch || undefined,
    category: selectedCategory || undefined,
    savedOnly: tab === 'saved' ? true : undefined,
    fromDate: fromDate || undefined,
  };

  const noticesQuery = useQuery({
    queryKey: QUERY_KEYS.public.notices(queryParams),
    queryFn: () => noticeService.list(queryParams, user?.id),
    enabled: mocksReady,
  });

  const handleToggleSave = async (notice: Notice) => {
    try {
      const res = await noticeService.toggleSave(notice.id, user?.id);
      await queryClient.invalidateQueries({ queryKey: QUERY_KEYS.public.all });
      notify.success({
        title: res.data.isSavedByCitizen ? tNotices('savedNotice') : tNotices('saveNotice'),
        description: notice.title[locale],
      });
    } catch {
      notify.error({ title: tErrors('genericTitle') });
    }
  };

  const items = noticesQuery.data?.data.items ?? [];
  const pagination = noticesQuery.data?.data.pagination;
  const categoryKeys = Object.keys(NOTICE_CATEGORY_LABELS) as NoticeCategory[];

  const chipOptions = [
    { value: '', label: tCommon('all') },
    ...categoryKeys.map((key) => ({
      value: key,
      label: NOTICE_CATEGORY_LABELS[key][locale],
    })),
  ];

  const listBody =
    !mocksReady || noticesQuery.isLoading ? (
      <CardSkeleton count={3} />
    ) : noticesQuery.isError ? (
      <ErrorState
        title={tErrors('genericTitle')}
        description={tErrors('genericDescription')}
        retryLabel={tCommon('retry')}
        onRetry={() => void noticesQuery.refetch()}
      />
    ) : items.length === 0 ? (
      <EmptyState title={tNotices('noNotices')} />
    ) : (
      <Stack gap="5">
        <SimpleGrid columns={{ base: 1, lg: 2 }} gap="4">
          {items.map((notice) => {
            const pillStyle = CITIZEN_PASTEL_BADGES[NOTICE_TONE[notice.category]];
            const thumbnailSrc =
              notice.attachmentType === 'IMAGE' && notice.attachmentUrl
                ? notice.attachmentUrl
                : NOTICE_IMAGE_MAP[notice.category];

            return (
              <Box
                key={notice.id}
                {...CARD_STYLE}
                overflow="hidden"
                transition="border-color 160ms ease, box-shadow 160ms ease"
                _hover={{
                  borderColor: '#12365B',
                  boxShadow: '0 8px 20px rgba(18, 54, 91, 0.08)',
                }}
              >
                <Grid
                  templateColumns={{ base: '1fr', sm: '1.5fr 1fr' }}
                  h="full"
                  alignItems="stretch"
                >
                  {/* Left: Notice Details */}
                  <Flex direction="column" justifyContent="space-between" gap="3" p="4">
                    <Stack gap="2">
                      <Flex
                        justifyContent="space-between"
                        alignItems="center"
                        flexWrap="wrap"
                        gap="1.5"
                      >
                        <HStack gap="1.5" flexWrap="wrap">
                          <Badge
                            bg={pillStyle.bg}
                            color={pillStyle.color}
                            size="sm"
                            borderRadius="full"
                            px="2.5"
                          >
                            {NOTICE_CATEGORY_LABELS[notice.category][locale]}
                          </Badge>
                          {notice.attachmentType !== 'NONE' ? (
                            <Badge
                              bg="#EAF2F8"
                              color="#12365B"
                              size="sm"
                              borderRadius="full"
                              px="2"
                            >
                              <HStack gap="1">
                                <LuPaperclip
                                  size={11}
                                  strokeWidth={ICON_STROKE_WIDTH}
                                  aria-hidden="true"
                                />
                                <span>{notice.attachmentType}</span>
                              </HStack>
                            </Badge>
                          ) : null}
                        </HStack>
                        <Text fontSize="0.75rem" color="#667085">
                          {formatDate(notice.publishedAt, { locale })}
                        </Text>
                      </Flex>

                      <Text
                        as="h3"
                        fontSize="1rem"
                        fontWeight="700"
                        color="#12365B"
                        lineHeight="1.35"
                      >
                        {notice.title[locale]}
                      </Text>

                      <Text fontSize="0.8125rem" color="#475569" lineHeight="1.5">
                        {notice.summary[locale]}
                      </Text>

                      <Text fontSize="0.75rem" color="#667085" fontWeight="500">
                        {tNotices('issuingAuthority')}: {notice.issuedBy[locale]}
                      </Text>
                    </Stack>

                    <Flex
                      gap="2"
                      flexWrap="wrap"
                      justifyContent="space-between"
                      alignItems="center"
                      pt="2.5"
                      borderTopWidth="1px"
                      borderColor="#E2E8F0"
                    >
                      <HStack gap="1.5">
                        <AppButton
                          size="sm"
                          variant={notice.isSavedByCitizen ? 'secondary' : 'outline'}
                          startIcon={<LuBookmark size={14} strokeWidth={ICON_STROKE_WIDTH} />}
                          onClick={() => handleToggleSave(notice)}
                        >
                          {notice.isSavedByCitizen ? tNotices('savedNotice') : tNotices('saveNotice')}
                        </AppButton>
                        <AppButton
                          size="sm"
                          variant="ghost"
                          startIcon={<LuShare2 size={14} strokeWidth={ICON_STROKE_WIDTH} />}
                          onClick={() =>
                            void shareOrCopyLink({
                              title: notice.title[locale],
                              path: ROUTES.CITIZEN.NOTICE_DETAIL(notice.id),
                              copiedMessage: tCommon('linkCopied'),
                            })
                          }
                        >
                          {tCommon('share')}
                        </AppButton>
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
                        <Link to={ROUTES.CITIZEN.NOTICE_DETAIL(notice.id)}>
                          <span>{tCommon('readMore')}</span>
                          <LuArrowRight size={14} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
                        </Link>
                      </Box>
                    </Flex>
                  </Flex>

                  {/* Right: Notice Context Image */}
                  <Box
                    bg="#FAF9F3"
                    borderTopWidth={{ base: '1px', sm: '0' }}
                    borderLeftWidth={{ base: '0', sm: '1px' }}
                    borderColor="#E2E8F0"
                    minH={{ base: '130px', sm: '100%' }}
                    overflow="hidden"
                  >
                    <chakra.img
                      src={thumbnailSrc}
                      alt={notice.title[locale]}
                      w="100%"
                      h="100%"
                      objectFit="cover"
                      objectPosition="center"
                      loading="lazy"
                      decoding="async"
                    />
                  </Box>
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
    );

  return (
    <Box w="full" bg="#FAF9F3">
      <CitizenPageHero
        title={tNotices('title')}
        subtitle={
          locale === 'hi'
            ? 'डिजिटल सूचना पटल — ग्राम पंचायत के सभी आधिकारिक आदेश, घोषणाएं और मुनादी।'
            : 'Digital Notice Board — official orders, Gram Sabha circulars, and public announcements.'
        }
        icon={<LuMegaphone size={24} strokeWidth={ICON_STROKE_WIDTH} />}
        iconBg="#FFF3E5"
        iconColor="#E87919"
        imageSrc="/images/carousel/banner-3.jpeg"
        imageConfig={{
          height: 'auto',
          aspectRatio: '3 / 2',
          objectFit: 'contain',
          objectPosition: 'center',
          frameBg: 'transparent',
        }}
        imageAlt={
          locale === 'hi'
            ? 'ग्राम पंचायत उमरवाड़ा सूचना पटल दृश्य'
            : 'Gram Panchayat Umarwada civic notice board banner'
        }
        breadcrumb={[
          { label: tNav('home'), href: ROUTES.CITIZEN.ROOT },
          { label: tNotices('title') },
        ]}
        actions={
          pagination ? (
            <Badge
              bg="#EAF2F8"
              color="#12365B"
              borderWidth="1px"
              borderColor="#CBD5E1"
              size="md"
              borderRadius="full"
              px="3.5"
              py="1"
              fontWeight="700"
            >
              {locale === 'hi'
                ? `सक्रिय सूचनाएँ (${pagination.totalItems})`
                : `Active Notices (${pagination.totalItems})`}
            </Badge>
          ) : undefined
        }
      />

      <ResponsiveContainer py={{ base: 4, md: 5 }}>
        <Stack gap="5">
          {items.length > 0 ? (
            <AnnouncementTickerBar
              notices={items}
              importantAnnouncement={items.find((n) => n.isPinned) ?? items[0] ?? null}
              locale={locale}
            />
          ) : null}

          <Box {...CARD_STYLE} p={{ base: '4', md: '5' }}>
            <Stack gap="4">
              <SimpleGrid columns={{ base: 1, md: 3 }} gap="3" alignItems="end">
                <Box gridColumn={{ md: 'span 2' }}>
                  <SearchBar
                    label={tCommon('search')}
                    placeholder={
                      locale === 'hi'
                        ? 'सूचना का विषय या तारीख खोजें...'
                        : 'Search notice subject or summary...'
                    }
                    value={search}
                    onChange={(next) => {
                      setSearch(next);
                      setPage(1);
                    }}
                  />
                </Box>
                <DateField
                  name="noticeFromDate"
                  label={tCommon('date')}
                  value={fromDate}
                  onChange={(e) => {
                    setFromDate(e.target.value);
                    setPage(1);
                  }}
                />
              </SimpleGrid>

              <CategoryFilterChips
                ariaLabel={locale === 'hi' ? 'सूचना श्रेणी फ़िल्टर' : 'Notice category filters'}
                options={chipOptions}
                selectedValue={selectedCategory}
                onSelect={(val) => {
                  setSelectedCategory(val);
                  setPage(1);
                }}
              />
            </Stack>
          </Box>

          <AppTabs
            value={tab}
            onValueChange={(val: string) => {
              setTab(val as 'latest' | 'saved');
              setPage(1);
            }}
            items={[
              { value: 'latest', label: tNotices('latestTab'), content: listBody },
              { value: 'saved', label: tNotices('savedTab'), content: listBody },
            ]}
          />
        </Stack>
      </ResponsiveContainer>
    </Box>
  );
}
