import { Box, Flex, Grid, HStack, Stack, Table, Text } from '@chakra-ui/react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { LuArrowLeft, LuCircleCheck, LuFileText, LuRotateCcw } from 'react-icons/lu';
import { useLocale } from '@/i18n/I18nContext';
import { useState } from 'react';
import { BaseCard } from '@/components/cards/base-card';
import { SearchBar } from '@/components/data-display/search-bar';
import { EmptyState } from '@/components/feedback/empty-state';
import { ErrorState } from '@/components/feedback/error-state';
import { CardSkeleton } from '@/components/feedback/skeletons';
import { notify } from '@/components/feedback/toast';
import { TextareaField } from '@/components/forms/textarea-field';
import { SelectField } from '@/components/forms/select-field';
import { AppButton, AppLinkButton } from '@/components/ui/button';
import { ROUTES } from '@/config/routes.config';
import { QUERY_KEYS } from '@/lib/query-keys';
import { useMocksReady } from '@/mocks/MockProvider';
import { ICON_STROKE_WIDTH, JIVNARA_SHADOWS } from '@/theme';
import type { AppLocale } from '@/types';
import { sarpanchService } from '../services/sarpanch.service';
import type { SarpanchNoticeReviewStatus } from '../types';
import { SarpanchAlertStrip, SarpanchStatusBadge } from './SarpanchPrimitives';

type NoticeTab = 'ALL' | SarpanchNoticeReviewStatus;

function getNoticeTone(status: SarpanchNoticeReviewStatus) {
  if (status === 'CORRECTION_PENDING') return 'returned' as const;
  if (status === 'REVIEWED') return 'approved' as const;
  if (status === 'PUBLISHED') return 'completed' as const;
  return 'pending' as const;
}

function getNoticeStatusLabel(status: SarpanchNoticeReviewStatus, locale: AppLocale) {
  if (status === 'CORRECTION_PENDING') return locale === 'hi' ? 'सुधार लंबित' : 'Correction Needed';
  if (status === 'REVIEWED') return locale === 'hi' ? 'समीक्षा पूर्ण' : 'Reviewed';
  if (status === 'PUBLISHED') return locale === 'hi' ? 'प्रकाशित' : 'Published';
  return locale === 'hi' ? 'प्रारूप (समीक्षा हेतु)' : 'Draft for Review';
}

export function SarpanchNoticesListView() {
  const locale = useLocale() as AppLocale;
  const mocksReady = useMocksReady();
  const [tab, setTab] = useState<NoticeTab>('ALL');
  const [category, setCategory] = useState('ALL');
  const [search, setSearch] = useState('');

  const query = useQuery({
    queryKey: QUERY_KEYS.userScoped.sarpanchNotices({ tab, category, search }),
    queryFn: () => sarpanchService.getNotices({ status: tab, category, search }),
    enabled: mocksReady,
  });

  const counts = query.data?.counts ?? {
    DRAFT: 0,
    CORRECTION_PENDING: 0,
    REVIEWED: 0,
    PUBLISHED: 0,
  };
  const items = query.data?.items ?? [];

  return (
    <Stack gap={{ base: '5', md: '6' }}>
      <Flex justifyContent="space-between" alignItems="flex-end" gap="4" flexWrap="wrap">
        <Stack gap="1">
          <Text fontSize="0.8125rem" fontWeight="600" color="#0F3D6E">
            GPDP / {locale === 'hi' ? 'सूचना समीक्षा' : 'Notice Review'}
          </Text>
          <Text
            as="h1"
            fontSize={{ base: '1.375rem', md: '1.75rem' }}
            fontWeight="700"
            color="#111827"
          >
            {locale === 'hi' ? 'सूचना समीक्षा और प्रारूप' : 'Notice Review & Drafts'}
          </Text>
          <Text fontSize="0.9375rem" color="#111827">
            {locale === 'hi'
              ? 'नागरिक सूचना पटल पर प्रकाशन से पहले मसौदा सूचनाओं की जाँच व सुधार सुझाव भेजें।'
              : 'Review draft citizen notices prepared by Sachiv before public release.'}
          </Text>
        </Stack>

        <AppLinkButton href={ROUTES.SARPANCH.DASHBOARD} variant="outline" size="sm">
          {locale === 'hi' ? 'डैशबोर्ड' : 'Dashboard'}
        </AppLinkButton>
      </Flex>

      <HStack gap="2" flexWrap="wrap">
        {(
          [
            { key: 'ALL', hi: 'सभी', en: 'All' },
            { key: 'DRAFT', hi: `समीक्षा हेतु (${counts.DRAFT})`, en: `For Review (${counts.DRAFT})` },
            {
              key: 'CORRECTION_PENDING',
              hi: `सुधार लंबित (${counts.CORRECTION_PENDING})`,
              en: `Correction (${counts.CORRECTION_PENDING})`,
            },
            {
              key: 'REVIEWED',
              hi: `समीक्षित (${counts.REVIEWED})`,
              en: `Reviewed (${counts.REVIEWED})`,
            },
            {
              key: 'PUBLISHED',
              hi: `प्रकाशित (${counts.PUBLISHED})`,
              en: `Published (${counts.PUBLISHED})`,
            },
          ] as const
        ).map((item) => {
          const isSelected = tab === item.key;
          return (
            <AppButton
              key={item.key}
              type="button"
              size="sm"
              variant="outline"
              bg={isSelected ? '#EBF2F9' : '#FFFFFF'}
              color={isSelected ? '#0F3D6E' : '#111827'}
              borderColor={isSelected ? '#0F3D6E' : '#DCE5EE'}
              _hover={{
                bg: isSelected ? '#EBF2F9' : '#EBF2F9',
                color: isSelected ? '#0F3D6E' : '#0F3D6E',
              }}
              onClick={() => setTab(item.key)}
            >
              {locale === 'hi' ? item.hi : item.en}
            </AppButton>
          );
        })}
      </HStack>

      <Flex gap="3" flexWrap="wrap" alignItems="flex-end">
        <Box flex="1" minW={{ base: '100%', sm: '260px' }} maxW={{ base: 'full', md: '440px' }}>
          <SearchBar
            label={locale === 'hi' ? 'सूचना खोजें' : 'Search notices'}
            placeholder={
              locale === 'hi' ? 'सूचना कोड या शीर्षक लिखें...' : 'Search code or notice title...'
            }
            value={search}
            onChange={setSearch}
          />
        </Box>
        <Box w={{ base: 'full', sm: '180px' }}>
          <SelectField
            label={locale === 'hi' ? 'श्रेणी' : 'Category'}
            value={category}
            onChange={setCategory}
            options={[
              { value: 'ALL', label: locale === 'hi' ? 'सभी श्रेणियाँ' : 'All Categories' },
              { value: 'जल', label: locale === 'hi' ? 'पेयजल' : 'Water' },
              { value: 'ग्राम सभा', label: locale === 'hi' ? 'ग्राम सभा' : 'Gram Sabha' },
              { value: 'स्वच्छता', label: locale === 'hi' ? 'स्वच्छता' : 'Sanitation' },
            ]}
            size="sm"
          />
        </Box>
      </Flex>

      {!mocksReady || query.isLoading ? <CardSkeleton count={3} /> : null}
      {query.isError ? (
        <ErrorState
          title={locale === 'hi' ? 'सूचना सूची लोड नहीं हो सकी' : 'Unable to load notices'}
          description={locale === 'hi' ? 'कृपया पुनः प्रयास करें।' : 'Please try again.'}
          onRetry={() => query.refetch()}
        />
      ) : null}

      {mocksReady && !query.isLoading && !query.isError ? (
        items.length === 0 ? (
          <EmptyState
            title={locale === 'hi' ? 'कोई सूचना नहीं मिली' : 'No notices found'}
            description={
              locale === 'hi'
                ? 'अन्य स्थिति टैब या खोज शब्द आज़माएँ।'
                : 'Try another filter tab or search keyword.'
            }
          />
        ) : (
          <Stack gap="4">
            {/* Desktop Notice Table */}
            <Box
              display={{ base: 'none', lg: 'block' }}
              overflowX="auto"
              bg="#FFFFFF"
              borderWidth="1px"
              borderColor="#E7EDF3"
              borderRadius="18px"
              boxShadow={JIVNARA_SHADOWS.cardAndKpi}
            >
              <Table.Root size="md" interactive>
                <Table.Header bg="#EBF2F9">
                  <Table.Row bg="#EBF2F9">
                    <Table.ColumnHeader ps="5" color="#111827" fontWeight="700">
                      {locale === 'hi' ? 'कोड' : 'Code'}
                    </Table.ColumnHeader>
                    <Table.ColumnHeader color="#111827" fontWeight="700">
                      {locale === 'hi' ? 'सूचना शीर्षक' : 'Notice Title'}
                    </Table.ColumnHeader>
                    <Table.ColumnHeader color="#111827" fontWeight="700">
                      {locale === 'hi' ? 'वार्ड / तिथि' : 'Ward / Date'}
                    </Table.ColumnHeader>
                    <Table.ColumnHeader color="#111827" fontWeight="700">{locale === 'hi' ? 'स्थिति' : 'Status'}</Table.ColumnHeader>
                    <Table.ColumnHeader textAlign="end" pe="5" color="#111827" fontWeight="700">
                      {locale === 'hi' ? 'कार्रवाई' : 'Action'}
                    </Table.ColumnHeader>
                  </Table.Row>
                </Table.Header>
                <Table.Body>
                  {items.map((notice) => (
                    <Table.Row key={notice.id} _hover={{ bg: '#EBF2F9' }} borderColor="#E7EDF3">
                      <Table.Cell ps="5" fontWeight="700" color="#0F3D6E">
                        {notice.code}
                      </Table.Cell>
                      <Table.Cell>
                        <Stack gap="0.5">
                          <Text fontWeight="600" color="#111827" fontSize="0.9375rem">
                            {notice.title[locale]}
                          </Text>
                          <Text fontSize="0.8125rem" color="#64748B">
                            {notice.categoryLabel[locale]}
                          </Text>
                        </Stack>
                      </Table.Cell>
                      <Table.Cell color="#111827">
                        {notice.wardLabel[locale]} • {notice.dateLabel[locale]}
                      </Table.Cell>
                      <Table.Cell>
                        <SarpanchStatusBadge
                          tone={getNoticeTone(notice.status)}
                          label={getNoticeStatusLabel(notice.status, locale)}
                        />
                      </Table.Cell>
                      <Table.Cell textAlign="end" pe="5">
                        <AppLinkButton
                          href={ROUTES.SARPANCH.NOTICE_DETAIL(notice.id)}
                          variant="primary"
                          size="sm"
                        >
                          {locale === 'hi' ? 'समीक्षा' : 'Review'}
                        </AppLinkButton>
                      </Table.Cell>
                    </Table.Row>
                  ))}
                </Table.Body>
              </Table.Root>
            </Box>

            {/* Mobile Cards */}
            <Stack gap="3.5" display={{ base: 'flex', lg: 'none' }}>
              {items.map((notice) => (
                <BaseCard key={notice.id} bg="#FFFFFF" borderColor="#E7EDF3" borderRadius="18px">
                  <Flex justifyContent="space-between" alignItems="center" gap="4" flexWrap="wrap">
                    <Stack gap="1.5" flex="1" minW="0">
                      <HStack gap="2" flexWrap="wrap">
                        <Text fontSize="0.8125rem" fontWeight="700" color="#0F3D6E">
                          {notice.code}
                        </Text>
                        <SarpanchStatusBadge
                          tone={getNoticeTone(notice.status)}
                          label={getNoticeStatusLabel(notice.status, locale)}
                        />
                        <SarpanchStatusBadge tone="info" label={notice.categoryLabel[locale]} />
                      </HStack>
                      <Text fontSize="1rem" fontWeight="600" color="#111827">
                        {notice.title[locale]}
                      </Text>
                      <Text fontSize="0.875rem" color="#111827">
                        {notice.wardLabel[locale]} • {notice.dateLabel[locale]}
                      </Text>
                    </Stack>

                    <AppLinkButton
                      href={ROUTES.SARPANCH.NOTICE_DETAIL(notice.id)}
                      variant="primary"
                      size="sm"
                    >
                      {locale === 'hi' ? 'प्रारूप समीक्षा' : 'Review Draft'}
                    </AppLinkButton>
                  </Flex>
                </BaseCard>
              ))}
            </Stack>
          </Stack>
        )
      ) : null}
    </Stack>
  );
}

export function SarpanchNoticeDetailView({ id }: { id: string }) {
  const locale = useLocale() as AppLocale;
  const mocksReady = useMocksReady();
  const queryClient = useQueryClient();
  const [suggestion, setSuggestion] = useState('');
  const [err, setErr] = useState<string | null>(null);

  const query = useQuery({
    queryKey: QUERY_KEYS.userScoped.sarpanchNoticeDetail(id),
    queryFn: () => sarpanchService.getNoticeDetail(id),
    enabled: mocksReady,
  });

  const reviewMutation = useMutation({
    mutationFn: (action: 'CORRECTION' | 'COMPLETE') =>
      sarpanchService.submitNoticeReview(id, { action, suggestion: suggestion.trim() }),
    onSuccess: (updated) => {
      setSuggestion('');
      setErr(null);
      void queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.userScoped.sarpanchNoticeDetail(id),
      });
      void queryClient.invalidateQueries({ queryKey: ['user-scoped', 'sarpanch'] });
      if (updated.status === 'REVIEWED') {
        notify.success({
          title: locale === 'hi' ? 'सूचना समीक्षा पूर्ण चिह्नित की गई' : 'Notice review completed',
        });
      } else {
        notify.info({
          title:
            locale === 'hi' ? 'सुधार सुझाव सचिव को भेजा गया' : 'Correction suggestion sent to Sachiv',
        });
      }
    },
  });

  const handleAction = (action: 'CORRECTION' | 'COMPLETE') => {
    if (action === 'CORRECTION' && suggestion.trim().length < 5) {
      setErr(
        locale === 'hi'
          ? 'सुधार भेजने के लिए कम से कम 5 अक्षरों का सुझाव लिखें।'
          : 'Enter at least 5 characters for correction feedback.',
      );
      return;
    }
    setErr(null);
    reviewMutation.mutate(action);
  };

  const notice = query.data;

  return (
    <Stack gap={{ base: '5', md: '6' }}>
      <Flex justifyContent="space-between" alignItems="center" gap="3" flexWrap="wrap">
        <Stack gap="1">
          <Text fontSize="0.8125rem" fontWeight="600" color="#0F3D6E">
            GPDP / {locale === 'hi' ? 'सूचना समीक्षा' : 'Notice Review'} / {notice?.code ?? id}
          </Text>
          <Text
            as="h1"
            fontSize={{ base: '1.375rem', md: '1.75rem' }}
            fontWeight="700"
            color="#111827"
          >
            {notice?.title[locale] ?? (locale === 'hi' ? 'सूचना प्रारूप' : 'Notice Draft')}
          </Text>
        </Stack>
        <AppLinkButton
          href={ROUTES.SARPANCH.NOTICES}
          variant="outline"
          size="sm"
          startIcon={<LuArrowLeft size={15} strokeWidth={ICON_STROKE_WIDTH} />}
        >
          {locale === 'hi' ? 'सूचना सूची' : 'All Notices'}
        </AppLinkButton>
      </Flex>

      {!mocksReady || query.isLoading ? <CardSkeleton count={3} /> : null}
      {query.isError ? (
        <ErrorState
          title={locale === 'hi' ? 'सूचना प्रारूप नहीं मिला' : 'Notice not found'}
          description={locale === 'hi' ? 'कृपया पुनः प्रयास करें।' : 'Please try again.'}
          onRetry={() => query.refetch()}
        />
      ) : null}

      {mocksReady && notice ? (
        <>
          <Grid templateColumns={{ base: '1fr', lg: '3fr 2fr' }} gap="5">
            {/* Left: Citizen-Facing Preview Box */}
            <BaseCard bg="#FFFFFF" borderColor="#E7EDF3" borderRadius="18px">
              <Stack gap="4">
                <HStack justifyContent="space-between" flexWrap="wrap" gap="2">
                  <HStack gap="2">
                    <LuFileText size={18} color="#0F3D6E" strokeWidth={ICON_STROKE_WIDTH} />
                    <Text fontSize="1.0625rem" fontWeight="700" color="#111827">
                      {locale === 'hi' ? 'नागरिक पोर्टल पूर्वावलोकन' : 'Citizen-Facing Preview'}
                    </Text>
                  </HStack>
                  <SarpanchStatusBadge
                    tone={getNoticeTone(notice.status)}
                    label={getNoticeStatusLabel(notice.status, locale)}
                  />
                </HStack>

                <Box
                  p="4.5"
                  borderRadius="14px"
                  bg="#EBF2F9"
                  borderWidth="1px"
                  borderColor="#DCE5EE"
                >
                  <Stack gap="2.5">
                    <SarpanchStatusBadge tone="info" label={notice.categoryLabel[locale]} />
                    <Text fontSize="1.125rem" fontWeight="700" color="#111827">
                      {notice.title[locale]}
                    </Text>
                    <Text fontSize="0.9375rem" color="#111827" lineHeight="1.65">
                      {notice.citizenPreviewBody[locale]}
                    </Text>
                  </Stack>
                </Box>

                <Grid templateColumns={{ base: '1fr', sm: 'repeat(3, 1fr)' }} gap="3">
                  <Box
                    p="3"
                    borderRadius="12px"
                    bg="#EBF2F9"
                    borderWidth="1px"
                    borderColor="#E7EDF3"
                  >
                    <Text fontSize="0.75rem" color="#64748B">
                      {locale === 'hi' ? 'जारी तिथि' : 'Issue Date'}
                    </Text>
                    <Text fontSize="0.875rem" fontWeight="700" color="#111827">
                      {notice.issueDateLabel[locale]}
                    </Text>
                  </Box>
                  <Box
                    p="3"
                    borderRadius="12px"
                    bg="#EBF2F9"
                    borderWidth="1px"
                    borderColor="#E7EDF3"
                  >
                    <Text fontSize="0.75rem" color="#64748B">
                      {locale === 'hi' ? 'प्रभावी अवधि' : 'Duration'}
                    </Text>
                    <Text fontSize="0.875rem" fontWeight="700" color="#111827">
                      {notice.durationLabel[locale]}
                    </Text>
                  </Box>
                  <Box
                    p="3"
                    borderRadius="12px"
                    bg="#EBF2F9"
                    borderWidth="1px"
                    borderColor="#E7EDF3"
                  >
                    <Text fontSize="0.75rem" color="#64748B">
                      {locale === 'hi' ? 'प्रभावित क्षेत्र' : 'Affected Area'}
                    </Text>
                    <Text fontSize="0.875rem" fontWeight="700" color="#111827">
                      {notice.affectedArea[locale]}
                    </Text>
                  </Box>
                </Grid>
              </Stack>
            </BaseCard>

            {/* Right: Corrections & Complete Action */}
            <Stack gap="5">
              <BaseCard bg="#FFFFFF" borderColor="#E7EDF3" borderRadius="18px">
                <Stack gap="3.5">
                  <Text fontSize="1.0625rem" fontWeight="700" color="#111827">
                    {locale === 'hi' ? 'सुधार या समीक्षा पूर्ण करें' : 'Corrections or Complete Review'}
                  </Text>
                  <TextareaField
                    label={locale === 'hi' ? 'सुझाव / संशोधन टिप्पणी' : 'Suggestion / Correction Note'}
                    placeholder={
                      locale === 'hi'
                        ? 'यदि कोई सुधार आवश्यक हो तो स्पष्ट लिखें...'
                        : 'Write required text or schedule corrections...'
                    }
                    value={suggestion}
                    onChange={(e) => {
                      setSuggestion(e.target.value);
                      if (err) setErr(null);
                    }}
                    error={err ?? undefined}
                  />
                  <HStack gap="2.5" flexWrap="wrap">
                    <AppButton
                      type="button"
                      variant="primary"
                      loading={reviewMutation.isPending}
                      startIcon={<LuCircleCheck size={15} strokeWidth={ICON_STROKE_WIDTH} />}
                      onClick={() => handleAction('COMPLETE')}
                    >
                      {locale === 'hi' ? 'समीक्षा पूरी करें' : 'Complete Review'}
                    </AppButton>
                    <AppButton
                      type="button"
                      variant="outline"
                      loading={reviewMutation.isPending}
                      startIcon={<LuRotateCcw size={15} strokeWidth={ICON_STROKE_WIDTH} />}
                      onClick={() => handleAction('CORRECTION')}
                    >
                      {locale === 'hi' ? 'सुधार भेजें' : 'Send Correction'}
                    </AppButton>
                  </HStack>
                </Stack>
              </BaseCard>

              {notice.suggestions.length > 0 ? (
                <BaseCard bg="#FFFFFF" borderColor="#E7EDF3" borderRadius="18px">
                  <Stack gap="2.5">
                    <Text fontSize="1rem" fontWeight="700" color="#111827">
                      {locale === 'hi' ? 'समीक्षा इतिहास' : 'Review Log'}
                    </Text>
                    {notice.suggestions.map((sg) => (
                      <Box
                        key={sg.id}
                        p="3"
                        borderRadius="12px"
                        bg="#EBF2F9"
                        borderWidth="1px"
                        borderColor="#E7EDF3"
                      >
                        <Text fontSize="0.875rem" color="#111827">
                          {sg.text}
                        </Text>
                      </Box>
                    ))}
                  </Stack>
                </BaseCard>
              ) : null}
            </Stack>
          </Grid>

          <SarpanchAlertStrip tone="info">
            {locale === 'hi'
              ? 'सरपंच की समीक्षा के बाद सूचना प्रकाशन पंचायत सचिव द्वारा किया जाता है।'
              : 'Final citizen portal publication is performed by Panchayat Sachiv after Sarpanch review.'}
          </SarpanchAlertStrip>
        </>
      ) : null}
    </Stack>
  );
}
