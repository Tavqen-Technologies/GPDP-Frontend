import { Badge, Box, chakra, Flex, HStack, SimpleGrid, Stack, Text } from '@chakra-ui/react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { LuArrowRight, LuBookmark, LuPaperclip, LuShare2 } from 'react-icons/lu';
import { Link } from 'react-router-dom';
import { useLocale, useTranslations } from '@/i18n/I18nContext';
import { useState } from 'react';
import { BaseCard } from '@/components/cards/base-card';
import { PageHero } from '@/components/common/PageHero';
import { NoticeBoardIllustration } from '@/components/common/ModuleIllustrations';
import { AnnouncementTickerBar } from '@/features/dashboard/components/AnnouncementTickerBar';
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
      <Stack gap="4">
        <SimpleGrid columns={{ base: 1, md: 2 }} gap="4">
          {items.map((notice) => {
            const pillStyle = CITIZEN_PASTEL_BADGES[NOTICE_TONE[notice.category]];
            return (
              <BaseCard key={notice.id}>
                <Stack gap="3" h="full" justifyContent="space-between">
                  <Stack gap="2">
                    <Flex
                      justifyContent="space-between"
                      alignItems="center"
                      flexWrap="wrap"
                      gap="2"
                    >
                      <HStack gap="2" flexWrap="wrap">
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
                          <Badge variant="outline" size="sm">
                            <HStack gap="1">
                              <LuPaperclip
                                size={12}
                                strokeWidth={ICON_STROKE_WIDTH}
                                aria-hidden="true"
                              />
                              <span>{notice.attachmentType}</span>
                            </HStack>
                          </Badge>
                        ) : null}
                      </HStack>
                      <Text textStyle="caption" color="fg.muted">
                        {formatDate(notice.publishedAt, { locale })}
                      </Text>
                    </Flex>

                    <Text as="h3" textStyle="heading4">
                      {notice.title[locale]}
                    </Text>
                    <Text textStyle="bodySmall" color="fg.muted">
                      {notice.summary[locale]}
                    </Text>
                    <Text textStyle="caption" color="fg.subtle">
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
                    borderColor="border.default"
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
                      fontSize="sm"
                      fontWeight="semibold"
                      color="action.primary"
                      textDecoration="none"
                      _hover={{ textDecoration: 'underline' }}
                    >
                      <Link to={ROUTES.CITIZEN.NOTICE_DETAIL(notice.id)}>
                        <span>{tCommon('readMore')}</span>
                        <LuArrowRight size={14} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
                      </Link>
                    </Box>
                  </Flex>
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
    );

  return (
    <ResponsiveContainer>
      <Stack gap="5">
        <PageHero
          title={tNotices('title')}
          subtitle={
            locale === 'hi'
              ? 'डिजिटल सूचना पटल — सभी आधिकारिक आदेश, घोषणाएं और मुनादी।'
              : 'Digital Notice Board — official orders, Gram Sabha circulars, and public announcements.'
          }
          iconKey="notices"
          gradient="linear-gradient(120deg, #FFF7DE, #FFE9CE, #FFF5E8)"
          illustration={<NoticeBoardIllustration />}
          breadcrumb={[
            { label: tNav('home'), href: ROUTES.CITIZEN.ROOT },
            { label: tNotices('title') },
          ]}
          actions={
            pagination ? (
              <Badge
                bg="citizen.infoBg"
                color="citizen.infoFg"
                size="md"
                borderRadius="full"
                px="3"
                py="1"
              >
                {locale === 'hi'
                  ? `सक्रिय सूचनाएं (${pagination.totalItems})`
                  : `Active Notices (${pagination.totalItems})`}
              </Badge>
            ) : undefined
          }
        />

        {items.length > 0 ? (
          <AnnouncementTickerBar
            notices={items}
            importantAnnouncement={items.find((n) => n.isPinned) ?? items[0] ?? null}
            locale={locale}
          />
        ) : null}

        <BaseCard>
          <Stack gap="3.5">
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

            {/* Horizontal Pastel/Green Category Filter Chips (PDF Pages 05 & 18) */}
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
                borderColor={selectedCategory === '' ? '#5288E8' : '#DCE5EE'}
                bg={selectedCategory === '' ? '#EBF2F9' : '#FFFFFF'}
                color={selectedCategory === '' ? '#0F3D6E' : '#111827'}
                fontSize="sm"
                fontWeight="semibold"
                _hover={{
                  bg: selectedCategory === '' ? '#EBF2F9' : '#EBF2F9',
                  color: selectedCategory === '' ? '#0F3D6E' : '#0F3D6E',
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
                    borderColor={active ? '#5288E8' : '#DCE5EE'}
                    bg={active ? '#EBF2F9' : '#FFFFFF'}
                    color={active ? '#0F3D6E' : '#111827'}
                    fontSize="sm"
                    fontWeight="medium"
                    _hover={{
                      bg: active ? '#EBF2F9' : '#EBF2F9',
                      color: active ? '#0F3D6E' : '#0F3D6E',
                    }}
                  >
                    {NOTICE_CATEGORY_LABELS[key][locale]}
                  </chakra.button>
                );
              })}
            </HStack>
          </Stack>
        </BaseCard>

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
  );
}
