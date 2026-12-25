import { Badge, Box, chakra, Flex, HStack, SimpleGrid, Stack, Text } from '@chakra-ui/react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { LuCircleCheck, LuFilePlus2, LuMapPin, LuRefreshCw } from 'react-icons/lu';
import { useNavigate } from 'react-router-dom';
import { useLocale, useTranslations } from '@/i18n/I18nContext';
import { useState } from 'react';
import { BaseCard } from '@/components/cards/base-card';
import { PageHero } from '@/components/common/PageHero';
import { TrackingTimelineIllustration } from '@/components/common/ModuleIllustrations';
import { ResponsiveContainer } from '@/components/common/responsive-container';
import { type FilterValues } from '@/components/data-display/filter-bar';
import { Pagination } from '@/components/data-display/pagination';
import { SearchBar } from '@/components/data-display/search-bar';
import { StatusBadge } from '@/components/data-display/status-badge';
import { Timeline } from '@/components/data-display/timeline';
import { EmptyState } from '@/components/feedback/empty-state';
import { ErrorState } from '@/components/feedback/error-state';
import { CardSkeleton } from '@/components/feedback/skeletons';
import { notify } from '@/components/feedback/toast';
import { DateField } from '@/components/forms/date-field';
import { SelectField } from '@/components/forms/select-field';
import { TextareaField } from '@/components/forms/textarea-field';
import { AppButton, AppLinkButton } from '@/components/ui/button';
import {
  COMPLAINT_CATEGORY_LABELS,
  getComplaintStatusMeta,
} from '@/constants/citizen.constants';
import { ROUTES } from '@/config/routes.config';
import { useDebounce } from '@/hooks';
import { QUERY_KEYS } from '@/lib/query-keys';
import { useMocksReady } from '@/mocks/MockProvider';
import { AppApiError } from '@/services/api/errors';
import { useAuthStore } from '@/store';
import { ICON_SIZES, ICON_STROKE_WIDTH } from '@/theme';
import type { AppLocale, Complaint, ComplaintCategory, ComplaintStatus } from '@/types';
import { formatDate, formatTime } from '@/utils/format-date';
import { complaintService } from '../services/complaint.service';

const QUICK_STATUS_FILTERS: Array<{ value: '' | ComplaintStatus; hi: string; en: string }> = [
  { value: '', hi: 'सभी', en: 'All' },
  { value: 'SUBMITTED', hi: 'दर्ज की गई', en: 'Submitted' },
  { value: 'UNDER_REVIEW', hi: 'समीक्षाधीन', en: 'Under Review' },
  { value: 'IN_PROGRESS', hi: 'कार्य प्रगति पर', en: 'In Progress' },
  { value: 'RESOLVED', hi: 'निराकृत', en: 'Resolved' },
  { value: 'CLOSED', hi: 'बंद', en: 'Closed' },
];

export function MyComplaintsView() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const locale = useLocale() as AppLocale;
  const t = useTranslations();
  const tCommon = useTranslations('common');
  const tNav = useTranslations('navigation');
  const tCmp = useTranslations('complaints');
  const tErrors = useTranslations('errors');

  const user = useAuthStore((state) => state.user);
  const mocksReady = useMocksReady();

  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search.trim(), 300);
  const [filters, setFilters] = useState<FilterValues>({ status: '', category: '' });
  const [fromDate, setFromDate] = useState('');
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [reopenReason, setReopenReason] = useState('');
  const [showReopenBox, setShowReopenBox] = useState(false);

  const listQuery = useQuery({
    queryKey: QUERY_KEYS.userScoped.complaints(user?.id ?? 'anon', {
      page,
      limit: 6,
      search: debouncedSearch,
      filters: { ...filters, fromDate },
    }),
    queryFn: () =>
      complaintService.list(
        {
          page,
          limit: 6,
          search: debouncedSearch || undefined,
          status: filters.status || undefined,
          category: filters.category || undefined,
          fromDate: fromDate || undefined,
        },
        user?.id,
      ),
    enabled: mocksReady && Boolean(user?.id),
  });

  const items = listQuery.data?.data.items ?? [];
  const pagination = listQuery.data?.data.pagination;

  const selectedComplaint: Complaint | null =
    items.find((item) => item.id === selectedId) ?? items[0] ?? null;

  const categoryOptions = (Object.keys(COMPLAINT_CATEGORY_LABELS) as ComplaintCategory[]).map(
    (key) => ({
      value: key,
      label: COMPLAINT_CATEGORY_LABELS[key][locale],
    }),
  );

  const refreshCaches = async () => {
    await queryClient.invalidateQueries({ queryKey: QUERY_KEYS.userScoped.all });
  };

  const handleConfirmResolution = async (complaintId: string) => {
    setBusyId(complaintId);
    try {
      await complaintService.close(complaintId, user?.id);
      await refreshCaches();
      notify.success({ title: tCmp('confirmResolution') });
    } catch (error) {
      notify.error({
        title: tErrors('genericTitle'),
        description: error instanceof AppApiError ? t(error.messageKey) : undefined,
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleReopenSubmit = async (complaintId: string) => {
    if (reopenReason.trim().length < 5) {
      notify.error({ title: t('validation.minLength') });
      return;
    }
    setBusyId(complaintId);
    try {
      await complaintService.reopen(complaintId, reopenReason.trim(), user?.id);
      setReopenReason('');
      setShowReopenBox(false);
      await refreshCaches();
      notify.success({ title: tCmp('requestReopen') });
    } catch (error) {
      notify.error({
        title: tErrors('genericTitle'),
        description: error instanceof AppApiError ? t(error.messageKey) : undefined,
      });
    } finally {
      setBusyId(null);
    }
  };

  const selectedTimelineItems = selectedComplaint
    ? selectedComplaint.statusTimeline.map((entry, idx) => {
        const isLast = idx === selectedComplaint.statusTimeline.length - 1;
        return {
          id: `${entry.status}-${idx}`,
          title: getComplaintStatusMeta(entry.status).label[locale],
          description: entry.note?.[locale],
          date: formatDate(entry.timestamp, { locale }),
          time: formatTime(entry.timestamp, { locale }),
          status: isLast ? ('current' as const) : ('completed' as const),
        };
      })
    : [];

  const totalComplaints = pagination?.totalItems ?? items.length;
  const pendingCount = items.filter((item) => item.status === 'PENDING' || item.status === 'SUBMITTED').length;
  const inProgressCount = items.filter((item) => item.status === 'IN_PROGRESS').length;
  const resolvedCount = items.filter((item) => item.status === 'RESOLVED').length;

  return (
    <ResponsiveContainer>
      <Stack gap="5">
        <PageHero
          title={tCmp('title')}
          subtitle={
            locale === 'hi'
              ? 'अपनी शिकायतों का विवरण, कार्रवाई और समाधान स्थिति देखें।'
              : 'Track registered grievances, official updates, and resolution timeline history.'
          }
          iconKey="trackComplaints"
          gradient="linear-gradient(120deg, #DBEAFE, #EDE9FE, #F5F3FF)"
          illustration={<TrackingTimelineIllustration />}
          breadcrumb={[
            { label: tNav('home'), href: ROUTES.CITIZEN.ROOT },
            { label: tCmp('title') },
          ]}
          primaryAction={
            <AppLinkButton
              href={ROUTES.CITIZEN.COMPLAINT_NEW}
              variant="primary"
              startIcon={<LuFilePlus2 size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} />}
            >
              {tCmp('newComplaint')}
            </AppLinkButton>
          }
          stats={
            <SimpleGrid columns={{ base: 2, md: 4 }} gap="3" pt="1">
              {[
                { label: locale === 'hi' ? 'कुल शिकायतें' : 'Total Complaints', value: totalComplaints, bg: '#FFFFFFD9', color: '#075A95' },
                { label: locale === 'hi' ? 'लंबित' : 'Pending', value: pendingCount, bg: '#FFF7ED', color: '#924400' },
                { label: locale === 'hi' ? 'कार्य प्रगति पर' : 'In Progress', value: inProgressCount, bg: '#EFF6FF', color: '#1D4ED8' },
                { label: locale === 'hi' ? 'समाधान पूर्ण' : 'Resolved', value: resolvedCount, bg: '#ECFDF5', color: '#19663D' },
              ].map((stat) => (
                <Box
                  key={stat.label}
                  bg={stat.bg}
                  borderWidth="1px"
                  borderColor="#D7E1EB"
                  borderRadius="14px"
                  px="3.5"
                  py="2.5"
                >
                  <Text fontSize="0.75rem" fontWeight="600" color="#566779">
                    {stat.label}
                  </Text>
                  <Text fontSize="1.375rem" fontWeight="700" color={stat.color}>
                    {stat.value}
                  </Text>
                </Box>
              ))}
            </SimpleGrid>
          }
        />

        {/* Pill Filters (PDF Pages 04 & 17) + Compact Search/Category/Date */}
        <Stack gap="3">
          <HStack gap="2" flexWrap="wrap">
            {QUICK_STATUS_FILTERS.map((chip) => {
              const active = (filters.status ?? '') === chip.value;
              return (
                <chakra.button
                  key={chip.value || 'all'}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setFilters((prev) => ({ ...prev, status: chip.value }));
                    setPage(1);
                  }}
                  px="3.5"
                  py="1.5"
                  minH="9"
                  borderRadius="12px"
                  borderWidth="1px"
                  borderColor={active ? '#5288E8' : '#D7E1EB'}
                  bg={active ? '#DFE8FF' : '#FFFFFF'}
                  color={active ? '#174D88' : '#344553'}
                  fontSize="sm"
                  fontWeight="semibold"
                  transition="all 150ms ease"
                  _hover={{
                    bg: active ? '#DFE8FF' : '#F6FAFD',
                    color: active ? '#174D88' : '#075A95',
                  }}
                >
                  {chip[locale]}
                </chakra.button>
              );
            })}
          </HStack>

          <BaseCard>
            <SimpleGrid columns={{ base: 1, md: 4 }} gap="3" alignItems="end">
              <Box gridColumn={{ md: 'span 2' }}>
                <SearchBar
                  label={tCommon('search')}
                  placeholder={
                    locale === 'hi'
                      ? 'शिकायत ID या विषय से खोजें...'
                      : 'Search by complaint ID or title...'
                  }
                  value={search}
                  onChange={(next) => {
                    setSearch(next);
                    setPage(1);
                  }}
                />
              </Box>
              <SelectField
                name="category"
                label={tCommon('category')}
                placeholder={tCommon('all')}
                options={categoryOptions}
                value={filters.category ?? ''}
                onChange={(value) => {
                  setFilters((prev) => ({ ...prev, category: value }));
                  setPage(1);
                }}
              />
              <DateField
                name="fromDate"
                label={tCommon('date')}
                value={fromDate}
                onChange={(event) => {
                  setFromDate(event.target.value);
                  setPage(1);
                }}
              />
            </SimpleGrid>
          </BaseCard>
        </Stack>

        {listQuery.isLoading || !mocksReady ? (
          <CardSkeleton count={3} />
        ) : listQuery.isError ? (
          <ErrorState
            title={tErrors('genericTitle')}
            description={tErrors('genericDescription')}
            retryLabel={tCommon('retry')}
            onRetry={() => void listQuery.refetch()}
          />
        ) : items.length === 0 ? (
          <EmptyState
            title={tCmp('noComplaints')}
            description={
              locale === 'hi'
                ? 'आपकी दर्ज की गई शिकायतें यहाँ दिखाई देंगी।'
                : 'Your registered complaints will appear here.'
            }
            actionLabel={tCmp('newComplaint')}
            onAction={() => navigate(ROUTES.CITIZEN.COMPLAINT_NEW)}
          />
        ) : (
          /* Master-Detail Split matching PDF Pages 04 & 17 */
          <SimpleGrid columns={{ base: 1, lg: 12 }} gap="5" alignItems="start">
            {/* Left Column: Registered Complaints List */}
            <Box gridColumn={{ lg: 'span 5' }}>
              <BaseCard>
                <Stack gap="3">
                  <Text as="h2" textStyle="heading4">
                    {locale === 'hi' ? 'आपकी दर्ज शिकायतें' : 'Your Filed Complaints'}
                  </Text>

                  <Stack gap="2.5">
                    {items.map((complaint) => {
                      const isSelected = selectedComplaint?.id === complaint.id;
                      const statusInfo = getComplaintStatusMeta(complaint.status);

                      return (
                        <chakra.button
                          key={complaint.id}
                          type="button"
                          onClick={() => {
                            setSelectedId(complaint.id);
                            setShowReopenBox(false);
                          }}
                          textAlign="left"
                          w="full"
                          p="3.5"
                          borderRadius="lg"
                          borderWidth="1px"
                          borderColor={isSelected ? 'action.primary' : 'border.default'}
                          bg={isSelected ? 'action.primary' : 'bg.surface'}
                          color={isSelected ? 'white' : 'fg.default'}
                          transition="all 150ms ease"
                          _hover={{
                            borderColor: 'action.primary',
                          }}
                        >
                          <Stack gap="1.5">
                            <HStack justifyContent="space-between" flexWrap="wrap" gap="2">
                              <Text
                                fontSize="xs"
                                fontWeight="bold"
                                color={isSelected ? 'whiteAlpha.900' : 'action.primary'}
                              >
                                {complaint.ticketNumber}
                              </Text>
                              <Badge
                                size="sm"
                                borderRadius="full"
                                px="2"
                                bg={isSelected ? 'whiteAlpha.200' : 'bg.subtle'}
                                color={isSelected ? 'white' : 'fg.default'}
                              >
                                {statusInfo.label[locale]}
                              </Badge>
                            </HStack>

                            <Text fontSize="sm" fontWeight="semibold" lineHeight="1.4">
                              {complaint.title}
                            </Text>

                            <Text fontSize="xs" color={isSelected ? 'whiteAlpha.800' : 'fg.muted'}>
                              {formatDate(complaint.createdAt, { locale })} • {tCommon('ward')}{' '}
                              {complaint.wardNumber}
                            </Text>
                          </Stack>
                        </chakra.button>
                      );
                    })}
                  </Stack>

                  {pagination && pagination.totalPages > 1 ? (
                    <Box pt="2">
                      <Pagination
                        page={pagination.page}
                        totalItems={pagination.totalItems}
                        pageSize={pagination.limit}
                        onPageChange={setPage}
                      />
                    </Box>
                  ) : null}
                </Stack>
              </BaseCard>
            </Box>

            {/* Right Column: Selected Complaint Details & Action Timeline */}
            {selectedComplaint ? (
              <Box gridColumn={{ lg: 'span 7' }}>
                <BaseCard>
                  <Stack gap="4">
                    <Flex
                      justifyContent="space-between"
                      alignItems="flex-start"
                      flexWrap="wrap"
                      gap="2"
                    >
                      <HStack gap="2" flexWrap="wrap">
                        <Badge
                          bg="action.primary.subtle"
                          color="action.primary"
                          size="sm"
                          borderRadius="full"
                          px="2.5"
                        >
                          {selectedComplaint.ticketNumber}
                        </Badge>
                        <StatusBadge
                          variant={getComplaintStatusMeta(selectedComplaint.status).semantic}
                          label={getComplaintStatusMeta(selectedComplaint.status).label[locale]}
                          showDot
                        />
                      </HStack>

                      <AppLinkButton
                        href={ROUTES.CITIZEN.COMPLAINT_DETAIL(selectedComplaint.id)}
                        size="sm"
                        variant="outline"
                      >
                        {tCommon('readMore')}
                      </AppLinkButton>
                    </Flex>

                    <Stack gap="1">
                      <Text as="h3" textStyle="heading3">
                        {selectedComplaint.title}
                      </Text>
                      <HStack gap="2" color="fg.muted" flexWrap="wrap">
                        <LuMapPin size={14} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
                        <Text textStyle="bodySmall">
                          {selectedComplaint.locality ? `${selectedComplaint.locality} • ` : ''}
                          {tCommon('ward')} {selectedComplaint.wardNumber}
                        </Text>
                      </HStack>
                      <Text textStyle="bodySmall" color="fg.muted" pt="1">
                        {selectedComplaint.description}
                      </Text>
                    </Stack>

                    <Box pt="2" borderTopWidth="1px" borderColor="border.default">
                      <Text textStyle="label" fontWeight="bold" mb="3">
                        {tCmp('timelineTitle')}
                      </Text>
                      <Timeline items={selectedTimelineItems} />
                    </Box>

                    {selectedComplaint.resolutionEvidenceUrl ? (
                      <HStack gap="3" flexWrap="wrap">
                        <Box
                          borderWidth="1px"
                          borderColor="border.default"
                          borderRadius="md"
                          overflow="hidden"
                          w="140px"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={selectedComplaint.resolutionEvidenceUrl}
                            alt={getComplaintStatusMeta('RESOLVED').label[locale]}
                            style={{ width: '100%', height: '88px', objectFit: 'cover' }}
                          />
                        </Box>
                      </HStack>
                    ) : null}

                    {/* Satisfaction / Reopen Blue Prompt Box (PDF Pages 04 & 17) */}
                    {selectedComplaint.status === 'RESOLVED' ? (
                      <Stack gap="3">
                        <Box
                          bg="citizen.infoBg"
                          color="citizen.infoFg"
                          borderWidth="1px"
                          borderColor="citizen.infoBorder"
                          borderRadius="md"
                          p="3.5"
                        >
                          <Text fontSize="sm" fontWeight="semibold" mb="2.5">
                            {locale === 'hi'
                              ? 'क्या आप समाधान से संतुष्ट हैं? आपकी प्रतिक्रिया अधिकृत समीक्षा में जाएगी।'
                              : 'Are you satisfied with the resolution? Your response updates official records.'}
                          </Text>
                          <HStack gap="3" flexWrap="wrap">
                            <AppButton
                              size="sm"
                              variant="primary"
                              loading={busyId === selectedComplaint.id}
                              startIcon={
                                <LuCircleCheck
                                  size={ICON_SIZES.sm}
                                  strokeWidth={ICON_STROKE_WIDTH}
                                />
                              }
                              onClick={() => handleConfirmResolution(selectedComplaint.id)}
                            >
                              {tCmp('confirmResolution')}
                            </AppButton>
                            <AppButton
                              size="sm"
                              variant="outline"
                              startIcon={
                                <LuRefreshCw size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} />
                              }
                              onClick={() => setShowReopenBox((prev) => !prev)}
                            >
                              {tCmp('requestReopen')}
                            </AppButton>
                          </HStack>
                        </Box>

                        {showReopenBox ? (
                          <Stack gap="2.5">
                            <TextareaField
                              name="reopenReason"
                              label={tCmp('reopenReasonLabel')}
                              placeholder={tCmp('reopenReasonPlaceholder')}
                              value={reopenReason}
                              onChange={(event) => setReopenReason(event.target.value)}
                            />
                            <HStack gap="2">
                              <AppButton
                                size="sm"
                                variant="danger"
                                loading={busyId === selectedComplaint.id}
                                onClick={() => handleReopenSubmit(selectedComplaint.id)}
                              >
                                {tCmp('requestReopen')}
                              </AppButton>
                              <AppButton
                                size="sm"
                                variant="ghost"
                                onClick={() => setShowReopenBox(false)}
                              >
                                {tCommon('cancel')}
                              </AppButton>
                            </HStack>
                          </Stack>
                        ) : null}
                      </Stack>
                    ) : null}
                  </Stack>
                </BaseCard>
              </Box>
            ) : null}
          </SimpleGrid>
        )}
      </Stack>
    </ResponsiveContainer>
  );
}
