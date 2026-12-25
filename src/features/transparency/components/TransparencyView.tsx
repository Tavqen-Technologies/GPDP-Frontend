import { Badge, Box, Flex, Grid, HStack, SimpleGrid, Stack, Text } from '@chakra-ui/react';
import { useQuery } from '@tanstack/react-query';
import { LuDownload, LuFileText, LuInfo } from 'react-icons/lu';
import { useLocale, useTranslations } from '@/i18n/I18nContext';
import { useState } from 'react';
import { BaseCard } from '@/components/cards/base-card';
import { StatCard } from '@/components/cards/stat-card';
import { PageHero } from '@/components/common/PageHero';
import { ResponsiveContainer } from '@/components/common/responsive-container';
import { Pagination } from '@/components/data-display/pagination';
import { SearchBar } from '@/components/data-display/search-bar';
import { StatusBadge } from '@/components/data-display/status-badge';
import { AppAlert } from '@/components/feedback/alert';
import { EmptyState } from '@/components/feedback/empty-state';
import { ErrorState } from '@/components/feedback/error-state';
import { CardSkeleton } from '@/components/feedback/skeletons';
import { SelectField } from '@/components/forms/select-field';
import { AppButton, AppLinkButton } from '@/components/ui/button';
import { FINANCIAL_ENTRY_TYPE_LABELS } from '@/constants/citizen.constants';
import { ROUTES } from '@/config/routes.config';
import { SarpanchBudgetDonutChart, SarpanchProgressBar } from '@/features/sarpanch/components/SarpanchCharts';
import { useDebounce } from '@/hooks';
import { QUERY_KEYS } from '@/lib/query-keys';
import { useMocksReady } from '@/mocks/MockProvider';
import type { AppLocale } from '@/types';
import { formatDecimalInr } from '@/utils/format-currency';
import { formatDate } from '@/utils/format-date';
import { transparencyService } from '../services/transparency.service';

type TransparencySection = 'RECEIPTS' | 'ALLOCATIONS' | 'EXPENDITURES' | 'PROJECTS' | 'DOCUMENTS';

export function TransparencyView() {
  const locale = useLocale() as AppLocale;
  const tCommon = useTranslations('common');
  const tNav = useTranslations('navigation');
  const tErrors = useTranslations('errors');

  const mocksReady = useMocksReady();
  const [fy, setFy] = useState('2025-26');
  const [activeTab, setActiveTab] = useState<TransparencySection>('RECEIPTS');
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search.trim(), 250);
  const [page, setPage] = useState(1);

  const summaryQuery = useQuery({
    queryKey: QUERY_KEYS.public.transparencySummary(fy),
    queryFn: () => transparencyService.getSummary(fy),
    enabled: mocksReady,
  });

  const receiptsQuery = useQuery({
    queryKey: QUERY_KEYS.public.transparencyList('receipts', { fy, page, search: debouncedSearch }),
    queryFn: () => transparencyService.getReceipts({ fy, page, limit: 6, search: debouncedSearch || undefined }),
    enabled: mocksReady && activeTab === 'RECEIPTS',
  });

  const allocationsQuery = useQuery({
    queryKey: QUERY_KEYS.public.transparencyList('allocations', { fy, page, search: debouncedSearch }),
    queryFn: () =>
      transparencyService.getAllocations({ fy, page, limit: 6, search: debouncedSearch || undefined }),
    enabled: mocksReady && activeTab === 'ALLOCATIONS',
  });

  const expendituresQuery = useQuery({
    queryKey: QUERY_KEYS.public.transparencyList('expenditures', { fy, page, search: debouncedSearch }),
    queryFn: () =>
      transparencyService.getExpenditures({ fy, page, limit: 6, search: debouncedSearch || undefined }),
    enabled: mocksReady && activeTab === 'EXPENDITURES',
  });

  const docsQuery = useQuery({
    queryKey: QUERY_KEYS.public.transparencyList('documents', { fy, page, search: debouncedSearch }),
    queryFn: () =>
      transparencyService.getDocuments({ fy, page, limit: 6, search: debouncedSearch || undefined }),
    enabled: mocksReady && activeTab === 'DOCUMENTS',
  });

  const summary = summaryQuery.data?.data;

  const currentListQuery =
    activeTab === 'RECEIPTS'
      ? receiptsQuery
      : activeTab === 'ALLOCATIONS'
        ? allocationsQuery
        : activeTab === 'EXPENDITURES'
          ? expendituresQuery
          : activeTab === 'DOCUMENTS'
            ? docsQuery
            : null;

  const entryItems =
    activeTab === 'RECEIPTS'
      ? receiptsQuery.data?.data.items ?? []
      : activeTab === 'ALLOCATIONS'
        ? allocationsQuery.data?.data.items ?? []
        : activeTab === 'EXPENDITURES'
          ? expendituresQuery.data?.data.items ?? []
          : [];

  const entryPagination =
    activeTab === 'RECEIPTS'
      ? receiptsQuery.data?.data.pagination
      : activeTab === 'ALLOCATIONS'
        ? allocationsQuery.data?.data.pagination
        : activeTab === 'EXPENDITURES'
          ? expendituresQuery.data?.data.pagination
          : activeTab === 'DOCUMENTS'
            ? docsQuery.data?.data.pagination
            : undefined;

  const docItems = docsQuery.data?.data.items ?? [];

  const maxQuarterlyAmount = Math.max(
    1,
    ...(summary?.receivedVsSpentSeries ?? []).flatMap((q) => [
      Math.abs(parseFloat(q.receivedDecimal)),
      Math.abs(parseFloat(q.spentDecimal)),
    ]),
  );

  return (
    <ResponsiveContainer>
      <Stack gap="5">
        <PageHero
          title={locale === 'hi' ? 'वित्तीय पारदर्शिता (ई-ग्रामस्वराज मॉडल)' : 'Financial Transparency'}
          subtitle={
            locale === 'hi'
              ? 'ग्राम पंचायत उमरवाड़ा की निधि प्राप्तियां, आवंटन, वास्तविक व्यय एवं सार्वजनिक लेखा विवरण।'
              : 'Transparent view of Gram Panchayat fund receipts, budget allocations, expenditures, and project balances.'
          }
          iconKey="transparency"
          gradient="linear-gradient(120deg, #EBF2F9, #FDFBF7, #FFF5EB)"
          breadcrumb={[
            { label: tNav('home'), href: ROUTES.CITIZEN.ROOT },
            { label: locale === 'hi' ? 'वित्तीय पारदर्शिता' : 'Financial Transparency' },
          ]}
          actions={
            <Box w={{ base: 'full', sm: '180px' }} bg="#FFFFFF" borderRadius="md" p="1">
              <SelectField
                label={locale === 'hi' ? 'वित्तीय वर्ष' : 'Financial Year'}
                value={fy}
                onChange={(nextFy) => {
                  setFy(nextFy);
                  setPage(1);
                }}
                options={[
                  { value: '2025-26', label: 'FY 2025-26' },
                  { value: '2026-27', label: 'FY 2026-27' },
                ]}
                size="sm"
              />
            </Box>
          }
        />

        {/* Mandatory System Record Disclaimer */}
        <AppAlert
          status="info"
          title={locale === 'hi' ? 'रिकॉर्ड सूचना' : 'System Financial Disclaimer'}
          description={
            locale === 'hi'
              ? 'सिस्टम में दर्ज वित्तीय जानकारी। (Financial information as recorded in the system.)'
              : 'Financial information as recorded in the system.'
          }
        />

        {/* Summary KPI Cards */}
        {!mocksReady || summaryQuery.isLoading ? (
          <CardSkeleton count={3} />
        ) : summaryQuery.isError || !summary ? (
          <ErrorState
            title={tErrors('genericTitle')}
            description={tErrors('genericDescription')}
            retryLabel={tCommon('retry')}
            onRetry={() => void summaryQuery.refetch()}
          />
        ) : (
          <Stack gap="5">
            <SimpleGrid columns={{ base: 1, sm: 2, lg: 5 }} gap="3.5">
              <StatCard
                title={locale === 'hi' ? 'कुल प्राप्त निधि' : 'Total Funds Received'}
                value={formatDecimalInr(summary.totalReceivedDecimal, locale)}
              />
              <StatCard
                title={locale === 'hi' ? 'कुल आवंटित निधि' : 'Total Allocated'}
                value={formatDecimalInr(summary.totalAllocatedDecimal, locale)}
              />
              <StatCard
                title={locale === 'hi' ? 'कुल दर्ज व्यय' : 'Total Expenditure'}
                value={formatDecimalInr(summary.totalExpenditureDecimal, locale)}
              />
              <StatCard
                title={locale === 'hi' ? 'अनावंटित निधि' : 'Unallocated Funds'}
                value={formatDecimalInr(summary.unallocatedFundsDecimal, locale)}
              />
              <StatCard
                title={locale === 'hi' ? 'उपलब्ध शेष राशि' : 'Available Balance'}
                value={formatDecimalInr(summary.availableBalanceDecimal, locale)}
              />
            </SimpleGrid>

            {/* Charts Grid: Received vs Spent & Budget Utilization + Category-wise & Project-wise */}
            <Grid templateColumns={{ base: '1fr', lg: '2fr 1fr' }} gap="4">
              <BaseCard>
                <Stack gap="3">
                  <Text as="h2" textStyle="heading4">
                    {locale === 'hi' ? 'तिमाही प्राप्ति बनाम व्यय' : 'Received vs Spent (Quarterly)'}
                  </Text>
                  <SimpleGrid columns={4} gap="3" pt="2">
                    {summary.receivedVsSpentSeries.map((point) => {
                      const recH = Math.max(
                        8,
                        Math.round((Math.abs(parseFloat(point.receivedDecimal)) / maxQuarterlyAmount) * 120),
                      );
                      const spentH = Math.max(
                        8,
                        Math.round((Math.abs(parseFloat(point.spentDecimal)) / maxQuarterlyAmount) * 120),
                      );
                      return (
                        <Stack key={point.quarterLabel.en} alignItems="center" gap="2">
                          <Flex alignItems="flex-end" h="130px" gap="2">
                            <Box
                              w={{ base: '16px', md: '24px' }}
                              h={`${recH}px`}
                              bg="#0F3D6E"
                              borderTopRadius="6px"
                              title={formatDecimalInr(point.receivedDecimal, locale)}
                            />
                            <Box
                              w={{ base: '16px', md: '24px' }}
                              h={`${spentH}px`}
                              bg="#F59E0B"
                              borderTopRadius="6px"
                              title={formatDecimalInr(point.spentDecimal, locale)}
                            />
                          </Flex>
                          <Text fontSize="xs" fontWeight="medium" color="fg.muted" textAlign="center">
                            {point.quarterLabel[locale]}
                          </Text>
                        </Stack>
                      );
                    })}
                  </SimpleGrid>
                  <HStack gap="4" justifyContent="center" pt="1">
                    <HStack gap="1.5">
                      <Box w="10px" h="10px" borderRadius="2px" bg="#0F3D6E" />
                      <Text fontSize="xs">{locale === 'hi' ? 'प्राप्ति' : 'Received'}</Text>
                    </HStack>
                    <HStack gap="1.5">
                      <Box w="10px" h="10px" borderRadius="2px" bg="#F59E0B" />
                      <Text fontSize="xs">{locale === 'hi' ? 'व्यय' : 'Spent'}</Text>
                    </HStack>
                  </HStack>
                </Stack>
              </BaseCard>

              <BaseCard>
                <Stack gap="2" alignItems="center">
                  <Text as="h2" textStyle="heading4">
                    {locale === 'hi' ? 'बजट उपयोग अनुपात' : 'Budget Utilization'}
                  </Text>
                  <SarpanchBudgetDonutChart
                    percent={summary.utilizationPercent}
                    spentLabel={`${locale === 'hi' ? 'व्यय' : 'Spent'}: ${formatDecimalInr(summary.totalExpenditureDecimal, locale)}`}
                    remainingLabel={`${locale === 'hi' ? 'शेष' : 'Balance'}: ${formatDecimalInr(summary.availableBalanceDecimal, locale)}`}
                  />
                </Stack>
              </BaseCard>
            </Grid>

            {/* Category-wise Spending */}
            {summary.categoryBreakdown.length > 0 ? (
              <BaseCard>
                <Stack gap="3.5">
                  <Text as="h2" textStyle="heading4">
                    {locale === 'hi' ? 'श्रेणी-वार व्यय विश्लेषण' : 'Category-wise Spending'}
                  </Text>
                  <SimpleGrid columns={{ base: 1, md: 2 }} gap="4">
                    {summary.categoryBreakdown.map((cat) => (
                      <Box key={cat.category.en}>
                        <SarpanchProgressBar
                          label={`${cat.category[locale]} — ${formatDecimalInr(cat.spentDecimal, locale)} / ${formatDecimalInr(cat.allocatedDecimal, locale)}`}
                          percent={cat.percent}
                        />
                      </Box>
                    ))}
                  </SimpleGrid>
                </Stack>
              </BaseCard>
            ) : null}

            {/* 5 Transparency Sections Tabs + Search */}
            <BaseCard>
              <Stack gap="4">
                <HStack gap="2" flexWrap="wrap" role="tablist" aria-label="Financial Ledger Sections">
                  {(
                    [
                      { id: 'RECEIPTS', hi: '1. निधि प्राप्तियां', en: '1. Fund Receipts' },
                      { id: 'ALLOCATIONS', hi: '2. निधि आवंटन', en: '2. Fund Allocations' },
                      { id: 'EXPENDITURES', hi: '3. व्यय एवं रिवर्सल', en: '3. Expenditures' },
                      { id: 'PROJECTS', hi: '4. कार्य-वार वित्तीय विवरण', en: '4. Project Financials' },
                      { id: 'DOCUMENTS', hi: '5. प्रकाशित वित्तीय दस्तावेज़', en: '5. Published Documents' },
                    ] as const
                  ).map((tab) => (
                    <AppButton
                      key={tab.id}
                      size="sm"
                      variant={activeTab === tab.id ? 'primary' : 'outline'}
                      onClick={() => {
                        setActiveTab(tab.id);
                        setPage(1);
                      }}
                    >
                      {tab[locale]}
                    </AppButton>
                  ))}
                </HStack>

                {activeTab !== 'PROJECTS' ? (
                  <SearchBar
                    label={tCommon('search')}
                    placeholder={
                      locale === 'hi'
                        ? 'प्रविष्टि संख्या, स्रोत, कार्य कोड या उद्देश्य खोजें...'
                        : 'Search entry number, source, purpose, or work code...'
                    }
                    value={search}
                    onChange={(next) => {
                      setSearch(next);
                      setPage(1);
                    }}
                  />
                ) : null}
              </Stack>
            </BaseCard>

            {/* Section Data Display */}
            {activeTab === 'PROJECTS' ? (
              summary.projectExpenditureBreakdown.length === 0 ? (
                <EmptyState title={tCommon('noData')} />
              ) : (
                <SimpleGrid columns={{ base: 1, md: 2 }} gap="4">
                  {summary.projectExpenditureBreakdown.map((proj) => (
                    <BaseCard key={proj.projectId}>
                      <Stack gap="3">
                        <HStack justifyContent="space-between" flexWrap="wrap" gap="2">
                          <Badge bg="#EBF2F9" color="#0F3D6E">
                            {proj.workCode}
                          </Badge>
                          <Text textStyle="caption" fontWeight="bold" color="#0F3D6E">
                            {proj.utilizationPercent}% {locale === 'hi' ? 'उपयोग' : 'Utilized'}
                          </Text>
                        </HStack>
                        <Text as="h3" textStyle="heading4">
                          {proj.projectName[locale]}
                        </Text>
                        <HStack justifyContent="space-between" flexWrap="wrap">
                          <Text textStyle="bodySmall" color="fg.muted">
                            {locale === 'hi' ? 'आवंटित:' : 'Allocated:'}{' '}
                            {formatDecimalInr(proj.allocatedDecimal, locale)}
                          </Text>
                          <Text textStyle="bodySmall" fontWeight="bold">
                            {locale === 'hi' ? 'व्यय:' : 'Spent:'}{' '}
                            {formatDecimalInr(proj.spentDecimal, locale)}
                          </Text>
                        </HStack>
                        <Box alignSelf="flex-start">
                          <AppLinkButton
                            href={ROUTES.CITIZEN.PROJECT_DETAIL(proj.projectId)}
                            size="sm"
                            variant="outline"
                          >
                            {locale === 'hi' ? 'कार्य विवरण देखें' : 'View Work Details'}
                          </AppLinkButton>
                        </Box>
                      </Stack>
                    </BaseCard>
                  ))}
                </SimpleGrid>
              )
            ) : currentListQuery?.isLoading ? (
              <CardSkeleton count={3} />
            ) : currentListQuery?.isError ? (
              <ErrorState
                title={tErrors('genericTitle')}
                description={tErrors('genericDescription')}
                retryLabel={tCommon('retry')}
                onRetry={() => void currentListQuery.refetch()}
              />
            ) : activeTab === 'DOCUMENTS' ? (
              docItems.length === 0 ? (
                <EmptyState title={tCommon('noData')} />
              ) : (
                <Stack gap="3">
                  {docItems.map((doc) => (
                    <BaseCard key={doc.id}>
                      <Flex justifyContent="space-between" alignItems="center" flexWrap="wrap" gap="3">
                        <HStack gap="3">
                          <LuFileText size={20} color="#0F3D6E" />
                          <Stack gap="0.5">
                            <Text textStyle="label" fontWeight="bold">
                              {doc.title[locale]}
                            </Text>
                            <Text textStyle="caption" color="fg.muted">
                              {doc.category[locale]} • {formatDate(doc.publishedAt, { locale })} •{' '}
                              {doc.fileSizeLabel}
                            </Text>
                          </Stack>
                        </HStack>
                        <AppLinkButton
                          href={doc.url}
                          external
                          size="sm"
                          variant="outline"
                          startIcon={<LuDownload size={14} />}
                        >
                          {tCommon('download')}
                        </AppLinkButton>
                      </Flex>
                    </BaseCard>
                  ))}
                  {entryPagination ? (
                    <Pagination
                      page={entryPagination.page}
                      totalItems={entryPagination.totalItems}
                      pageSize={entryPagination.limit}
                      onPageChange={setPage}
                    />
                  ) : null}
                </Stack>
              )
            ) : entryItems.length === 0 ? (
              <EmptyState title={tCommon('noData')} />
            ) : (
              <Stack gap="3.5">
                {entryItems.map((entry) => (
                  <BaseCard key={entry.id}>
                    <Stack gap="2.5">
                      <Flex justifyContent="space-between" alignItems="flex-start" flexWrap="wrap" gap="2">
                        <HStack gap="2" flexWrap="wrap">
                          <Badge bg="#EBF2F9" color="#0F3D6E">
                            {entry.entryNumber}
                          </Badge>
                          <StatusBadge
                            variant={
                              entry.isReversal
                                ? 'error'
                                : entry.type === 'RECEIPT'
                                  ? 'success'
                                  : entry.type === 'ALLOCATION'
                                    ? 'info'
                                    : 'warning'
                            }
                            label={FINANCIAL_ENTRY_TYPE_LABELS[entry.type][locale]}
                          />
                          {entry.reversesEntryNumber ? (
                            <Badge bg="#FEE2E2" color="#B91C1C">
                              {locale === 'hi' ? 'रिवर्सल संदर्भ:' : 'Reverses:'} {entry.reversesEntryNumber}
                            </Badge>
                          ) : null}
                        </HStack>
                        <Text
                          fontSize="lg"
                          fontWeight="bold"
                          color={entry.isReversal ? '#B91C1C' : '#111827'}
                        >
                          {formatDecimalInr(entry.amountDecimal, locale, true)}
                        </Text>
                      </Flex>

                      <Text textStyle="bodyMedium" fontWeight="semibold">
                        {entry.purpose[locale]}
                      </Text>

                      <HStack justifyContent="space-between" flexWrap="wrap" gap="2">
                        <Text textStyle="caption" color="fg.muted">
                          {locale === 'hi' ? 'स्रोत:' : 'Source:'} {entry.source[locale]} •{' '}
                          {locale === 'hi' ? 'श्रेणी:' : 'Category:'} {entry.category[locale]}
                        </Text>
                        <Text textStyle="caption" color="fg.muted">
                          {formatDate(entry.entryDate, { locale })}
                        </Text>
                      </HStack>

                      {entry.publicDocumentUrl ? (
                        <Box alignSelf="flex-start" pt="1">
                          <AppLinkButton
                            href={entry.publicDocumentUrl}
                            external
                            size="sm"
                            variant="outline"
                            startIcon={<LuDownload size={13} />}
                          >
                            {entry.publicDocumentTitle?.[locale] ?? tCommon('download')}
                          </AppLinkButton>
                        </Box>
                      ) : null}
                    </Stack>
                  </BaseCard>
                ))}

                {entryPagination ? (
                  <Pagination
                    page={entryPagination.page}
                    totalItems={entryPagination.totalItems}
                    pageSize={entryPagination.limit}
                    onPageChange={setPage}
                  />
                ) : null}
              </Stack>
            )}

            <HStack
              bg="#EBF2F9"
              borderWidth="1px"
              borderColor="#DCE5EE"
              borderRadius="lg"
              px="4"
              py="3"
              gap="2"
            >
              <LuInfo size={16} color="#0F3D6E" />
              <Text fontSize="xs" color="#111827">
                {locale === 'hi'
                  ? 'सिस्टम में दर्ज वित्तीय जानकारी। केवल सार्वजनिक रूप से स्वीकृत विवरण प्रदर्शित किए गए हैं।'
                  : 'Financial information as recorded in the system. Only publicly authorized ledger entries are displayed.'}
              </Text>
            </HStack>
          </Stack>
        )}
      </Stack>
    </ResponsiveContainer>
  );
}
