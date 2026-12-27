import { Box, Flex, Grid, HStack, Stack, Table, Text } from '@chakra-ui/react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { LuCircleAlert, LuTriangleAlert, LuArrowLeft, LuCircleCheck, LuEye, LuFileText, LuLock, LuSend } from 'react-icons/lu';
import { useLocale } from '@/i18n/I18nContext';
import { useState } from 'react';
import { BaseCard } from '@/components/cards/base-card';
import { Pagination } from '@/components/data-display/pagination';
import { SearchBar } from '@/components/data-display/search-bar';
import { EmptyState } from '@/components/feedback/empty-state';
import { ErrorState } from '@/components/feedback/error-state';
import { AppModal } from '@/components/feedback/modal';
import { CardSkeleton } from '@/components/feedback/skeletons';
import { notify } from '@/components/feedback/toast';
import { DateField } from '@/components/forms/date-field';
import { SelectField } from '@/components/forms/select-field';
import { TextareaField } from '@/components/forms/textarea-field';
import { AppButton, AppLinkButton } from '@/components/ui/button';
import { ROUTES } from '@/config/routes.config';
import { DocumentViewer } from '@/features/citizen-shared';
import { QUERY_KEYS } from '@/lib/query-keys';
import { useMocksReady } from '@/mocks/MockProvider';
import { ICON_STROKE_WIDTH, JIVNARA_SHADOWS } from '@/theme';
import type { AppLocale } from '@/types';
import { sarpanchService } from '../services/sarpanch.service';
import type { SarpanchProposalDoc } from '../types';
import { SarpanchAlertStrip, SarpanchStatCard, SarpanchStatusBadge } from './SarpanchPrimitives';

type ComplaintFilterChip =
  'ALL' | 'OVERDUE' | 'HIGH_PRIORITY' | 'PENDING_ACTION' | 'IN_PROGRESS' | 'CONFIDENTIAL';

export function SarpanchComplaintsListView() {
  const locale = useLocale() as AppLocale;
  const mocksReady = useMocksReady();
  const [filter, setFilter] = useState<ComplaintFilterChip>('ALL');
  const [ward, setWard] = useState('ALL');
  const [category, setCategory] = useState('ALL');
  const [priority, setPriority] = useState('ALL');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const query = useQuery({
    queryKey: QUERY_KEYS.userScoped.sarpanchComplaints({
      filter,
      ward,
      category,
      priority,
      search,
    }),
    queryFn: () => sarpanchService.getComplaints({ filter, ward, category, priority, search }),
    enabled: mocksReady,
  });

  const data = query.data;
  const pageSize = 5;
  const items = data?.items ?? [];
  const pagedItems = items.slice((page - 1) * pageSize, page * pageSize);

  return (
    <Stack gap={{ base: '5', md: '6' }}>
      <Flex justifyContent="space-between" alignItems="flex-end" gap="4" flexWrap="wrap">
        <Stack gap="1">
          <Text fontSize="0.8125rem" fontWeight="600" color="#0F3D6E">
            GPDP / {locale === 'hi' ? 'शिकायत निगरानी' : 'Complaint Monitoring'}
          </Text>
          <Text
            as="h1"
            fontSize={{ base: '1.375rem', md: '1.75rem' }}
            fontWeight="700"
            color="#111827"
          >
            {locale === 'hi' ? 'शिकायत निगरानी' : 'Complaint Monitoring'}
          </Text>
          <Text fontSize="0.9375rem" color="#111827">
            {locale === 'hi'
              ? 'लंबित, समय सीमा पार और उच्च प्राथमिकता वाली शिकायतों की समीक्षा करें।'
              : 'Monitor open, overdue, and high-priority complaints across all village wards.'}
          </Text>
        </Stack>
        <AppLinkButton href={ROUTES.SARPANCH.DASHBOARD} variant="outline" size="sm">
          {locale === 'hi' ? 'डैशबोर्ड' : 'Dashboard'}
        </AppLinkButton>
      </Flex>

      {mocksReady && data ? (
        <Grid
          templateColumns={{ base: 'repeat(2, minmax(0, 1fr))', lg: 'repeat(4, minmax(0, 1fr))' }}
          gap={{ base: '3.5', md: '5' }}
        >
          <SarpanchStatCard
            label={locale === 'hi' ? 'कुल खुली शिकायतें' : 'Total Open'}
            value={data.summary.open}
            icon={<LuCircleAlert size={22} strokeWidth={ICON_STROKE_WIDTH} />}
            tone="blue"
          />
          <SarpanchStatCard
            label={locale === 'hi' ? 'उच्च प्राथमिकता' : 'High Priority'}
            value={data.summary.highPriority}
            icon={<LuTriangleAlert size={22} strokeWidth={ICON_STROKE_WIDTH} />}
            tone="amber"
          />
          <SarpanchStatCard
            label={locale === 'hi' ? 'समय सीमा पार' : 'Overdue'}
            value={data.summary.overdue}
            icon={<LuTriangleAlert size={22} strokeWidth={ICON_STROKE_WIDTH} />}
            tone="red"
          />
          <SarpanchStatCard
            label={locale === 'hi' ? 'इस माह समाधान' : 'Resolved This Month'}
            value={data.summary.resolvedThisMonth}
            icon={<LuCircleCheck size={22} strokeWidth={ICON_STROKE_WIDTH} />}
            tone="green"
          />
        </Grid>
      ) : null}

      {/* Filter Chips */}
      <HStack gap="2" flexWrap="wrap">
        {(
          [
            { key: 'ALL', hi: 'सभी', en: 'All' },
            { key: 'OVERDUE', hi: 'समय सीमा पार', en: 'Overdue' },
            { key: 'HIGH_PRIORITY', hi: 'उच्च प्राथमिकता', en: 'High Priority' },
            { key: 'PENDING_ACTION', hi: 'कार्रवाई बाकी', en: 'Action Pending' },
            { key: 'IN_PROGRESS', hi: 'प्रगति पर', en: 'In Progress' },
            { key: 'CONFIDENTIAL', hi: 'गोपनीय', en: 'Confidential' },
          ] as const
        ).map((chip) => {
          const isSelected = filter === chip.key;
          return (
            <AppButton
              key={chip.key}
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
              onClick={() => {
                setFilter(chip.key);
                setPage(1);
              }}
            >
              {locale === 'hi' ? chip.hi : chip.en}
            </AppButton>
          );
        })}
      </HStack>

      <Flex gap="3" flexWrap="wrap" alignItems="flex-end">
        <Box flex="1" minW={{ base: '100%', sm: '260px' }}>
          <SearchBar
            label={locale === 'hi' ? 'शिकायत खोजें' : 'Search complaints'}
            placeholder={locale === 'hi' ? 'टिकट नंबर या विषय खोजें...' : 'Search ticket or title...'}
            value={search}
            onChange={(val) => {
              setSearch(val);
              setPage(1);
            }}
          />
        </Box>
        <Box w={{ base: 'full', sm: '155px' }}>
          <SelectField
            label={locale === 'hi' ? 'वार्ड' : 'Ward'}
            value={ward}
            onChange={(val) => {
              setWard(val);
              setPage(1);
            }}
            options={[
              { value: 'ALL', label: locale === 'hi' ? 'सभी वार्ड' : 'All Wards' },
              { value: '01', label: locale === 'hi' ? 'वार्ड 01' : 'Ward 01' },
              { value: '02', label: locale === 'hi' ? 'वार्ड 02' : 'Ward 02' },
              { value: '03', label: locale === 'hi' ? 'वार्ड 03' : 'Ward 03' },
              { value: '04', label: locale === 'hi' ? 'वार्ड 04' : 'Ward 04' },
              { value: '05', label: locale === 'hi' ? 'वार्ड 05' : 'Ward 05' },
              { value: '06', label: locale === 'hi' ? 'वार्ड 06' : 'Ward 06' },
              { value: '07', label: locale === 'hi' ? 'वार्ड 07' : 'Ward 07' },
              { value: '08', label: locale === 'hi' ? 'वार्ड 08' : 'Ward 08' },
            ]}
            size="sm"
          />
        </Box>
        <Box w={{ base: 'full', sm: '170px' }}>
          <SelectField
            label={locale === 'hi' ? 'श्रेणी' : 'Category'}
            value={category}
            onChange={(val) => {
              setCategory(val);
              setPage(1);
            }}
            options={[
              { value: 'ALL', label: locale === 'hi' ? 'सभी श्रेणियाँ' : 'All Categories' },
              { value: 'water', label: locale === 'hi' ? 'जल आपूर्ति' : 'Water' },
              { value: 'drain', label: locale === 'hi' ? 'नाली / सफाई' : 'Drainage' },
              { value: 'road', label: locale === 'hi' ? 'सड़क / प्रकाश' : 'Road / Light' },
            ]}
            size="sm"
          />
        </Box>
        <Box w={{ base: 'full', sm: '155px' }}>
          <SelectField
            label={locale === 'hi' ? 'प्राथमिकता' : 'Priority'}
            value={priority}
            onChange={(val) => {
              setPriority(val);
              setPage(1);
            }}
            options={[
              { value: 'ALL', label: locale === 'hi' ? 'सभी' : 'All' },
              { value: 'HIGH', label: locale === 'hi' ? 'उच्च' : 'High' },
              { value: 'MEDIUM', label: locale === 'hi' ? 'मध्यम' : 'Medium' },
              { value: 'LOW', label: locale === 'hi' ? 'सामान्य' : 'Low' },
            ]}
            size="sm"
          />
        </Box>
      </Flex>

      {!mocksReady || query.isLoading ? <CardSkeleton count={3} /> : null}
      {query.isError ? (
        <ErrorState
          title={locale === 'hi' ? 'शिकायत सूची लोड नहीं हो सकी' : 'Unable to load complaints'}
          description={locale === 'hi' ? 'कृपया पुनः प्रयास करें।' : 'Please try again.'}
          onRetry={() => query.refetch()}
        />
      ) : null}

      {mocksReady && !query.isLoading && !query.isError ? (
        pagedItems.length === 0 ? (
          <EmptyState
            title={locale === 'hi' ? 'कोई शिकायत नहीं मिली' : 'No matching complaints'}
            description={locale === 'hi' ? 'अन्य फ़िल्टर चुनकर देखें।' : 'Try changing filters or search.'}
          />
        ) : (
          <Stack gap="4">
            {/* Desktop Complaints Table */}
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
                      {locale === 'hi' ? 'टिकट' : 'Ticket'}
                    </Table.ColumnHeader>
                    <Table.ColumnHeader color="#111827" fontWeight="700">
                      {locale === 'hi' ? 'शिकायत विषय' : 'Subject'}
                    </Table.ColumnHeader>
                    <Table.ColumnHeader color="#111827" fontWeight="700">{locale === 'hi' ? 'वार्ड' : 'Ward'}</Table.ColumnHeader>
                    <Table.ColumnHeader color="#111827" fontWeight="700">{locale === 'hi' ? 'स्थिति' : 'Status'}</Table.ColumnHeader>
                    <Table.ColumnHeader textAlign="end" pe="5" color="#111827" fontWeight="700">
                      {locale === 'hi' ? 'कार्रवाई' : 'Action'}
                    </Table.ColumnHeader>
                  </Table.Row>
                </Table.Header>
                <Table.Body>
                  {pagedItems.map((item) => (
                    <Table.Row key={item.id} _hover={{ bg: '#EBF2F9' }} borderColor="#E7EDF3">
                      <Table.Cell ps="5" fontWeight="700" color="#0F3D6E">
                        {item.ticketNumber}
                      </Table.Cell>
                      <Table.Cell>
                        <Stack gap="0.5">
                          <Text fontWeight="600" color="#111827" fontSize="0.9375rem">
                            {item.title[locale]}
                          </Text>
                          <Text fontSize="0.8125rem" color="#64748B">
                            {item.category[locale]} • {item.slaDeadlineNote[locale]}
                          </Text>
                        </Stack>
                      </Table.Cell>
                      <Table.Cell color="#111827">
                        {locale === 'hi' ? `वार्ड ${item.wardNumber}` : `Ward ${item.wardNumber}`}
                      </Table.Cell>
                      <Table.Cell>
                        <HStack gap="1.5" flexWrap="wrap">
                          <SarpanchStatusBadge
                            tone={
                              item.state === 'OVERDUE'
                                ? 'rejected'
                                : item.state === 'RESOLVED'
                                  ? 'completed'
                                  : 'inProgress'
                            }
                            label={
                              item.state === 'OVERDUE'
                                ? locale === 'hi'
                                  ? 'समय सीमा पार'
                                  : 'Overdue'
                                : item.state === 'RESOLVED'
                                  ? locale === 'hi'
                                    ? 'समाधान'
                                    : 'Resolved'
                                  : locale === 'hi'
                                    ? 'प्रगति पर'
                                    : 'In Progress'
                            }
                          />
                          {item.isConfidential ? (
                            <SarpanchStatusBadge
                              tone="info"
                              label={locale === 'hi' ? 'गोपनीय' : 'Confidential'}
                            />
                          ) : null}
                        </HStack>
                      </Table.Cell>
                      <Table.Cell textAlign="end" pe="5">
                        <AppLinkButton
                          href={ROUTES.SARPANCH.COMPLAINT_DETAIL(item.id)}
                          variant="primary"
                          size="sm"
                        >
                          {locale === 'hi' ? 'फ़ॉलो-अप' : 'Follow-up'}
                        </AppLinkButton>
                      </Table.Cell>
                    </Table.Row>
                  ))}
                </Table.Body>
              </Table.Root>
            </Box>

            {/* Mobile Cards */}
            <Stack gap="3.5" display={{ base: 'flex', lg: 'none' }}>
              {pagedItems.map((item) => (
                <BaseCard key={item.id} bg="#FFFFFF" borderColor="#E7EDF3" borderRadius="18px">
                  <Flex justifyContent="space-between" alignItems="center" gap="4" flexWrap="wrap">
                    <Stack gap="1.5" flex="1" minW="0">
                      <HStack gap="2" flexWrap="wrap">
                        <Text fontSize="0.8125rem" fontWeight="700" color="#0F3D6E">
                          {item.ticketNumber}
                        </Text>
                        <SarpanchStatusBadge
                          tone={
                            item.state === 'OVERDUE'
                              ? 'rejected'
                              : item.state === 'RESOLVED'
                                ? 'completed'
                                : 'inProgress'
                          }
                          label={
                            item.state === 'OVERDUE'
                              ? locale === 'hi'
                                ? 'समय सीमा पार'
                                : 'Overdue'
                              : item.state === 'RESOLVED'
                                ? locale === 'hi'
                                  ? 'समाधान'
                                  : 'Resolved'
                                : locale === 'hi'
                                  ? 'प्रगति पर'
                                  : 'In Progress'
                          }
                        />
                        {item.isConfidential ? (
                          <SarpanchStatusBadge
                            tone="info"
                            label={locale === 'hi' ? 'गोपनीय' : 'Confidential'}
                          />
                        ) : null}
                      </HStack>

                      <Text fontSize="1rem" fontWeight="600" color="#111827">
                        {item.title[locale]}
                      </Text>

                      <Text fontSize="0.875rem" color="#111827">
                        {locale === 'hi' ? `वार्ड ${item.wardNumber}` : `Ward ${item.wardNumber}`} •{' '}
                        {item.category[locale]} • {item.slaDeadlineNote[locale]}
                      </Text>
                    </Stack>

                    <AppLinkButton
                      href={ROUTES.SARPANCH.COMPLAINT_DETAIL(item.id)}
                      variant="primary"
                      size="sm"
                    >
                      {locale === 'hi' ? 'फ़ॉलो-अप देखें' : 'View Follow-up'}
                    </AppLinkButton>
                  </Flex>
                </BaseCard>
              ))}
            </Stack>

            <Pagination
              page={page}
              totalItems={items.length}
              pageSize={pageSize}
              onPageChange={setPage}
            />
          </Stack>
        )
      ) : null}
    </Stack>
  );
}

export function SarpanchComplaintDetailView({ id }: { id: string }) {
  const locale = useLocale() as AppLocale;
  const mocksReady = useMocksReady();
  const queryClient = useQueryClient();
  const [dueDate, setDueDate] = useState('2026-12-20');
  const [message, setMessage] = useState('');
  const [previewDoc, setPreviewDoc] = useState<SarpanchProposalDoc | null>(null);

  const query = useQuery({
    queryKey: QUERY_KEYS.userScoped.sarpanchComplaintDetail(id),
    queryFn: () => sarpanchService.getComplaintDetail(id),
    enabled: mocksReady,
  });

  const followupMutation = useMutation({
    mutationFn: () =>
      sarpanchService.sendComplaintFollowup(id, {
        dueDate,
        message: message.trim(),
      }),
    onSuccess: () => {
      setMessage('');
      void queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.userScoped.sarpanchComplaintDetail(id),
      });
      void queryClient.invalidateQueries({ queryKey: ['user-scoped', 'sarpanch'] });
      notify.success({
        title: locale === 'hi' ? 'सचिव को फॉलो-अप निर्देश भेजा गया' : 'Follow-up instruction sent',
      });
    },
  });

  const complaint = query.data;

  return (
    <Stack gap={{ base: '5', md: '6' }}>
      <Flex justifyContent="space-between" alignItems="center" gap="3" flexWrap="wrap">
        <Stack gap="1">
          <Text fontSize="0.8125rem" fontWeight="600" color="#0F3D6E">
            GPDP / {locale === 'hi' ? 'शिकायत निगरानी' : 'Complaints'} /{' '}
            {complaint?.ticketNumber ?? id}
          </Text>
          <Text
            as="h1"
            fontSize={{ base: '1.375rem', md: '1.75rem' }}
            fontWeight="700"
            color="#111827"
          >
            {complaint?.title[locale] ??
              (locale === 'hi' ? 'शिकायत फ़ॉलो-अप' : 'Complaint Follow-up')}
          </Text>
        </Stack>

        <AppLinkButton
          href={ROUTES.SARPANCH.COMPLAINTS}
          variant="outline"
          size="sm"
          startIcon={<LuArrowLeft size={15} strokeWidth={ICON_STROKE_WIDTH} />}
        >
          {locale === 'hi' ? 'शिकायत सूची' : 'All Complaints'}
        </AppLinkButton>
      </Flex>

      {!mocksReady || query.isLoading ? <CardSkeleton count={3} /> : null}
      {query.isError ? (
        <ErrorState
          title={locale === 'hi' ? 'शिकायत विवरण नहीं मिला' : 'Complaint not found'}
          description={locale === 'hi' ? 'कृपया पुनः प्रयास करें।' : 'Please try again.'}
          onRetry={() => query.refetch()}
        />
      ) : null}

      {mocksReady && complaint ? (
        <>
          {complaint.state === 'OVERDUE' ? (
            <SarpanchAlertStrip tone="danger">
              {locale === 'hi'
                ? `${complaint.slaDeadlineNote.hi} — कृपया सचिव से तत्काल कार्य प्रगति रिपोर्ट माँगें।`
                : `${complaint.slaDeadlineNote.en} — Request immediate action status from Sachiv.`}
            </SarpanchAlertStrip>
          ) : null}

          {complaint.isConfidential ? (
            <HStack
              bg="#EBF2F9"
              color="#0F3D6E"
              borderWidth="1px"
              borderColor="#DCE5EE"
              borderRadius="14px"
              px="4"
              py="2.5"
              gap="2"
            >
              <LuLock size={16} strokeWidth={ICON_STROKE_WIDTH} />
              <Text fontSize="0.875rem" fontWeight="600">
                {locale === 'hi'
                  ? 'गोपनीय श्रेणी शिकायत — केवल अधिकृत अधिकारियों हेतु दृश्य।'
                  : 'Confidential complaint — visible to authorized Panchayat officials only.'}
              </Text>
            </HStack>
          ) : null}

          <Grid templateColumns={{ base: '1fr', lg: '3fr 2fr' }} gap="5">
            <Stack gap="5">
              <BaseCard bg="#FFFFFF" borderColor="#E7EDF3" borderRadius="18px">
                <Stack gap="3">
                  <Flex justifyContent="space-between" alignItems="center" flexWrap="wrap" gap="2">
                    <Text fontSize="1.0625rem" fontWeight="700" color="#111827">
                      {locale === 'hi' ? 'शिकायत सारांश' : 'Complaint Summary'}
                    </Text>
                    <SarpanchStatusBadge
                      tone={complaint.state === 'OVERDUE' ? 'rejected' : 'inProgress'}
                      label={complaint.slaDeadlineNote[locale]}
                    />
                  </Flex>

                  <Text fontSize="0.9375rem" color="#111827" lineHeight="1.65">
                    {complaint.description[locale]}
                  </Text>

                  <Text fontSize="0.875rem" color="#64748B">
                    {locale === 'hi'
                      ? `वार्ड ${complaint.wardNumber}`
                      : `Ward ${complaint.wardNumber}`}{' '}
                    • {complaint.category[locale]} •{' '}
                    {locale === 'hi'
                      ? `${complaint.daysOpen} दिन खुले`
                      : `${complaint.daysOpen} days open`}
                  </Text>
                </Stack>
              </BaseCard>

              <BaseCard bg="#FFFFFF" borderColor="#E7EDF3" borderRadius="18px">
                <Stack gap="3">
                  <Text fontSize="1.0625rem" fontWeight="700" color="#111827">
                    {locale === 'hi' ? 'संलग्न साक्ष्य' : 'Submitted Evidence'}
                  </Text>
                  <Stack gap="2.5">
                    {complaint.attachments.map((doc) => (
                      <Flex
                        key={doc.id}
                        p="3"
                        borderRadius="12px"
                        bg="#EBF2F9"
                        borderWidth="1px"
                        borderColor="#E7EDF3"
                        justifyContent="space-between"
                        alignItems="center"
                        gap="3"
                      >
                        <HStack gap="2.5">
                          <LuFileText size={18} color="#1D4ED8" strokeWidth={ICON_STROKE_WIDTH} />
                          <Stack gap="0">
                            <Text fontSize="0.875rem" fontWeight="600" color="#111827">
                              {doc.title[locale]}
                            </Text>
                            <Text fontSize="0.75rem" color="#64748B">
                              {doc.fileType} • {doc.sizeLabel}
                            </Text>
                          </Stack>
                        </HStack>
                        <AppButton
                          type="button"
                          variant="outline"
                          size="sm"
                          startIcon={<LuEye size={14} strokeWidth={ICON_STROKE_WIDTH} />}
                          onClick={() => setPreviewDoc(doc)}
                        >
                          {locale === 'hi' ? 'देखें' : 'Preview'}
                        </AppButton>
                      </Flex>
                    ))}
                  </Stack>
                </Stack>
              </BaseCard>
            </Stack>

            <Stack gap="5">
              <BaseCard bg="#FFFFFF" borderColor="#E7EDF3" borderRadius="18px">
                <Stack gap="3.5">
                  <Text fontSize="1.0625rem" fontWeight="700" color="#111827">
                    {locale === 'hi' ? 'सचिव से कार्रवाई माँगें' : 'Request Sachiv Action'}
                  </Text>
                  <DateField
                    label={locale === 'hi' ? 'अपेक्षित पूर्णता तिथि' : 'Target Due Date'}
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                  />
                  <TextareaField
                    label={locale === 'hi' ? 'फॉलो-अप निर्देश' : 'Follow-up Note'}
                    placeholder={
                      locale === 'hi'
                        ? 'जैसे: कृपया आज निरीक्षण टीम भेजकर शाम तक रिपोर्ट दें।'
                        : 'e.g., Inspect the site today and submit action report by 5 PM.'
                    }
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                  />
                  <AppButton
                    type="button"
                    variant="primary"
                    loading={followupMutation.isPending}
                    disabled={message.trim().length < 3}
                    startIcon={<LuSend size={15} strokeWidth={ICON_STROKE_WIDTH} />}
                    onClick={() => followupMutation.mutate()}
                  >
                    {locale === 'hi' ? 'निर्देश भेजें' : 'Send Instruction'}
                  </AppButton>
                </Stack>
              </BaseCard>

              <BaseCard bg="#FFFFFF" borderColor="#E7EDF3" borderRadius="18px">
                <Stack gap="3">
                  <Text fontSize="1.0625rem" fontWeight="700" color="#111827">
                    {locale === 'hi' ? 'कार्रवाई टाइमलाइन' : 'Action Timeline'}
                  </Text>
                  <Stack gap="2.5">
                    {complaint.timeline.map((step) => (
                      <Box
                        key={step.id}
                        p="3"
                        borderRadius="12px"
                        bg="#EBF2F9"
                        borderWidth="1px"
                        borderColor="#E7EDF3"
                      >
                        <Flex justifyContent="space-between" alignItems="center" gap="2" mb="1">
                          <Text fontSize="0.875rem" fontWeight="700" color="#111827">
                            {step.title[locale]}
                          </Text>
                          <SarpanchStatusBadge tone={step.tone} label={step.statusLabel[locale]} />
                        </Flex>
                        <Text fontSize="0.8125rem" color="#64748B">
                          {step.subtitle[locale]}
                        </Text>
                      </Box>
                    ))}
                  </Stack>
                </Stack>
              </BaseCard>
            </Stack>
          </Grid>
        </>
      ) : null}

      <AppModal
        open={Boolean(previewDoc)}
        onOpenChange={(open) => {
          if (!open) setPreviewDoc(null);
        }}
        title={
          previewDoc?.title[locale] ?? (locale === 'hi' ? 'दस्तावेज़ पूर्वावलोकन' : 'Document Preview')
        }
        size="lg"
      >
        {previewDoc ? (
          <DocumentViewer
            url={previewDoc.url}
            title={previewDoc.title[locale]}
            type={previewDoc.fileType}
          />
        ) : null}
      </AppModal>
    </Stack>
  );
}
