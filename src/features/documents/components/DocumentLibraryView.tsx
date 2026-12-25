import { Badge, Box, Flex, HStack, SimpleGrid, Stack, Text } from '@chakra-ui/react';
import { useQuery } from '@tanstack/react-query';
import { LuDownload, LuEye, LuFileText } from 'react-icons/lu';
import { LazyDocumentViewer } from '@/features/citizen-shared';
import { useLocale, useTranslations } from '@/i18n/I18nContext';
import { useState } from 'react';
import { BaseCard } from '@/components/cards/base-card';
import { PageHero } from '@/components/common/PageHero';
import { ResponsiveContainer } from '@/components/common/responsive-container';
import { Pagination } from '@/components/data-display/pagination';
import { SearchBar } from '@/components/data-display/search-bar';
import { EmptyState } from '@/components/feedback/empty-state';
import { ErrorState } from '@/components/feedback/error-state';
import { AppModal } from '@/components/feedback/modal';
import { CardSkeleton } from '@/components/feedback/skeletons';
import { AppButton, AppLinkButton } from '@/components/ui/button';
import { DOCUMENT_CATEGORY_LABELS } from '@/constants/citizen.constants';
import { ROUTES } from '@/config/routes.config';
import { useDebounce } from '@/hooks';
import { QUERY_KEYS } from '@/lib/query-keys';
import { useMocksReady } from '@/mocks/MockProvider';
import type { AppLocale, PublicDocumentCategory, PublicDocumentItem } from '@/types';
import { formatDate } from '@/utils/format-date';
import { documentLibraryService } from '../services/document.service';

export function DocumentLibraryView() {
  const locale = useLocale() as AppLocale;
  const tCommon = useTranslations('common');
  const tNav = useTranslations('navigation');
  const tErrors = useTranslations('errors');

  const mocksReady = useMocksReady();
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search.trim(), 250);
  const [selectedCategory, setSelectedCategory] = useState<'' | PublicDocumentCategory>('');
  const [page, setPage] = useState(1);
  const [previewDoc, setPreviewDoc] = useState<PublicDocumentItem | null>(null);

  const queryParams = {
    page,
    limit: 6,
    search: debouncedSearch || undefined,
    category: selectedCategory || undefined,
  };

  const docsQuery = useQuery({
    queryKey: QUERY_KEYS.public.documents(queryParams),
    queryFn: () => documentLibraryService.list(queryParams),
    enabled: mocksReady,
  });

  const items = docsQuery.data?.data.items ?? [];
  const pagination = docsQuery.data?.data.pagination;
  const categories = Object.keys(DOCUMENT_CATEGORY_LABELS) as PublicDocumentCategory[];

  return (
    <ResponsiveContainer>
      <Stack gap="5">
        <PageHero
          title={locale === 'hi' ? 'सार्वजनिक दस्तावेज़ पुस्तकालय' : 'Document Library'}
          subtitle={
            locale === 'hi'
              ? 'आवेदन प्रपत्र, शासकीय आदेश, पंचायत प्रतिवेदन, परिपत्र व सार्वजनिक अभिलेख खोजें व डाउनलोड करें।'
              : 'Search, preview, and download official application forms, government orders, reports, and circulars.'
          }
          iconKey="documents"
          gradient="linear-gradient(120deg, #E0F2FE, #EDE9FE, #F6FAFD)"
          breadcrumb={[
            { label: tNav('home'), href: ROUTES.CITIZEN.ROOT },
            { label: locale === 'hi' ? 'दस्तावेज़ पुस्तकालय' : 'Document Library' },
          ]}
        />

        <BaseCard>
          <Stack gap="3.5">
            <SearchBar
              label={tCommon('search')}
              placeholder={
                locale === 'hi'
                  ? 'दस्तावेज़ का नाम या क्रमांक खोजें...'
                  : 'Search document title or reference number...'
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
                  {DOCUMENT_CATEGORY_LABELS[cat][locale]}
                </AppButton>
              ))}
            </HStack>
          </Stack>
        </BaseCard>

        {!mocksReady || docsQuery.isLoading ? (
          <CardSkeleton count={3} />
        ) : docsQuery.isError ? (
          <ErrorState
            title={tErrors('genericTitle')}
            description={tErrors('genericDescription')}
            retryLabel={tCommon('retry')}
            onRetry={() => void docsQuery.refetch()}
          />
        ) : items.length === 0 ? (
          <EmptyState title={tCommon('noData')} />
        ) : (
          <Stack gap="4">
            <SimpleGrid columns={{ base: 1, md: 2 }} gap="4">
              {items.map((doc) => (
                <BaseCard key={doc.id}>
                  <Stack gap="3" h="full" justifyContent="space-between">
                    <Stack gap="2">
                      <Flex justifyContent="space-between" flexWrap="wrap" gap="2">
                        <Badge bg="#E4F3FF" color="#075A95">
                          {DOCUMENT_CATEGORY_LABELS[doc.category][locale]}
                        </Badge>
                        <Text textStyle="caption" color="fg.muted">
                          {formatDate(doc.publishedAt, { locale })} • {doc.fileSizeLabel}
                        </Text>
                      </Flex>

                      <HStack gap="2" alignItems="flex-start">
                        <LuFileText size={18} color="#075A95" style={{ flexShrink: 0, marginTop: '2px' }} />
                        <Text as="h3" textStyle="heading4">
                          {doc.title[locale]}
                        </Text>
                      </HStack>

                      {doc.documentNumber ? (
                        <Text textStyle="caption" color="fg.muted">
                          {locale === 'hi' ? 'संदर्भ क्रमांक:' : 'Ref No:'} {doc.documentNumber}
                        </Text>
                      ) : null}

                      {doc.description ? (
                        <Text textStyle="bodySmall" color="fg.muted">
                          {doc.description[locale]}
                        </Text>
                      ) : null}
                    </Stack>

                    <HStack gap="2.5" pt="2" flexWrap="wrap">
                      <AppButton
                        size="sm"
                        variant="outline"
                        startIcon={<LuEye size={14} />}
                        onClick={() => setPreviewDoc(doc)}
                      >
                        {locale === 'hi' ? 'पूर्वावलोकन' : 'Preview'}
                      </AppButton>
                      <AppLinkButton
                        href={doc.fileUrl}
                        external
                        size="sm"
                        variant="primary"
                        startIcon={<LuDownload size={14} />}
                      >
                        {tCommon('download')}
                      </AppLinkButton>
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

        <AppModal
          open={Boolean(previewDoc)}
          onOpenChange={(open) => {
            if (!open) setPreviewDoc(null);
          }}
          title={previewDoc ? previewDoc.title[locale] : ''}
        >
          {previewDoc ? (
            <Box>
              <LazyDocumentViewer
                url={previewDoc.fileUrl}
                title={previewDoc.title[locale]}
                type={previewDoc.fileType}
                fileName={previewDoc.documentNumber ?? previewDoc.title[locale]}
              />
            </Box>
          ) : null}
        </AppModal>
      </Stack>
    </ResponsiveContainer>
  );
}
