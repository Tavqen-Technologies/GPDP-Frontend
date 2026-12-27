import { Box, Flex, Grid, HStack, Stack, Table, Text } from '@chakra-ui/react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { LuArrowLeft, LuCalendar, LuCircleCheck, LuDownload, LuEye, LuFileText, LuIndianRupee, LuMapPin, LuRotateCcw } from 'react-icons/lu';
import { useLocale } from '@/i18n/I18nContext';
import { useState } from 'react';
import { BaseCard } from '@/components/cards/base-card';
import { Pagination } from '@/components/data-display/pagination';
import { SearchBar } from '@/components/data-display/search-bar';
import { ConfirmDialog } from '@/components/feedback/confirm-dialog';
import { EmptyState } from '@/components/feedback/empty-state';
import { ErrorState } from '@/components/feedback/error-state';
import { AppModal } from '@/components/feedback/modal';
import { CardSkeleton } from '@/components/feedback/skeletons';
import { notify } from '@/components/feedback/toast';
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

type ApprovalTab = 'PENDING' | 'APPROVED' | 'RETURNED';

export function SarpanchApprovalsListView() {
  const locale = useLocale() as AppLocale;
  const mocksReady = useMocksReady();
  const [statusTab, setStatusTab] = useState<ApprovalTab>('PENDING');
  const [search, setSearch] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('ALL');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [wardFilter, setWardFilter] = useState('ALL');
  const [page, setPage] = useState(1);

  const query = useQuery({
    queryKey: QUERY_KEYS.userScoped.sarpanchApprovals({
      statusTab,
      search,
      categoryFilter,
      priorityFilter,
      wardFilter,
    }),
    queryFn: () =>
      sarpanchService.getApprovals({
        status: statusTab,
        search,
        category: categoryFilter,
        priority: priorityFilter,
        ward: wardFilter,
      }),
    enabled: mocksReady,
  });

  const filteredItems = query.data?.items ?? [];

  const pageSize = 5;
  const pagedItems = filteredItems.slice((page - 1) * pageSize, page * pageSize);
  const counts = query.data?.counts ?? { PENDING: 0, APPROVED: 0, RETURNED: 0 };

  return (
    <Stack gap={{ base: '5', md: '6' }}>
      <Flex justifyContent="space-between" alignItems="flex-end" gap="4" flexWrap="wrap">
        <Stack gap="1">
          <Text fontSize="0.8125rem" fontWeight="600" color="#0F3D6E">
            GPDP / {locale === 'hi' ? 'अनुमोदन कतार' : 'Approval Queue'}
          </Text>
          <Text
            as="h1"
            fontSize={{ base: '1.375rem', md: '1.75rem' }}
            fontWeight="700"
            color="#111827"
          >
            {locale === 'hi' ? 'अनुमोदन कतार' : 'Approval Queue'}
          </Text>
          <Text fontSize="0.9375rem" color="#111827">
            {locale === 'hi'
              ? 'वार्ड, लागत और संलग्न दस्तावेज़ के साथ प्रस्ताव सूची।'
              : 'Review proposals submitted by Sachiv and engineering team with cost & attachments.'}
          </Text>
        </Stack>
        <AppLinkButton href={ROUTES.SARPANCH.DASHBOARD} variant="outline" size="sm">
          {locale === 'hi' ? 'डैशबोर्ड' : 'Dashboard'}
        </AppLinkButton>
      </Flex>

      {/* Status Tabs */}
      <HStack gap="2" flexWrap="wrap">
        {(
          [
            {
              key: 'PENDING',
              labelHi: `लंबित (${counts.PENDING})`,
              labelEn: `Pending (${counts.PENDING})`,
            },
            {
              key: 'APPROVED',
              labelHi: `स्वीकृत (${counts.APPROVED})`,
              labelEn: `Approved (${counts.APPROVED})`,
            },
            {
              key: 'RETURNED',
              labelHi: `वापस भेजे (${counts.RETURNED})`,
              labelEn: `Returned (${counts.RETURNED})`,
            },
          ] as const
        ).map((tab) => {
          const isSelected = statusTab === tab.key;
          return (
            <AppButton
              key={tab.key}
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
                setStatusTab(tab.key);
                setPage(1);
              }}
            >
              {locale === 'hi' ? tab.labelHi : tab.labelEn}
            </AppButton>
          );
        })}
      </HStack>

      {/* Search + Priority Filter */}
      <Flex gap="3" flexWrap="wrap" alignItems="flex-end">
        <Box flex="1" minW={{ base: '100%', sm: '260px' }}>
          <SearchBar
            label={locale === 'hi' ? 'प्रस्ताव खोजें' : 'Search proposals'}
            placeholder={
              locale === 'hi'
                ? 'प्रस्ताव कोड या शीर्षक लिखें (जैसे PR-026)...'
                : 'Search by proposal code or title...'
            }
            value={search}
            onChange={(val) => {
              setSearch(val);
              setPage(1);
            }}
          />
        </Box>
        <Box w={{ base: 'full', sm: '170px' }}>
          <SelectField
            label={locale === 'hi' ? 'श्रेणी' : 'Category'}
            value={categoryFilter}
            onChange={(val) => {
              setCategoryFilter(val);
              setPage(1);
            }}
            options={[
              { value: 'ALL', label: locale === 'hi' ? 'सभी श्रेणियाँ' : 'All Categories' },
              { value: 'DRAINAGE', label: locale === 'hi' ? 'नाली निर्माण' : 'Drainage' },
              { value: 'INFRASTRUCTURE', label: locale === 'hi' ? 'सड़क / भवन' : 'Infrastructure' },
              { value: 'LIGHTING', label: locale === 'hi' ? 'स्ट्रीट लाइट' : 'Lighting' },
              { value: 'SANITATION', label: locale === 'hi' ? 'स्वच्छता' : 'Sanitation' },
              { value: 'EQUIPMENT', label: locale === 'hi' ? 'उपकरण' : 'Equipment' },
            ]}
            size="sm"
          />
        </Box>
        <Box w={{ base: 'full', sm: '150px' }}>
          <SelectField
            label={locale === 'hi' ? 'वार्ड' : 'Ward'}
            value={wardFilter}
            onChange={(val) => {
              setWardFilter(val);
              setPage(1);
            }}
            options={[
              { value: 'ALL', label: locale === 'hi' ? 'सभी वार्ड' : 'All Wards' },
              { value: '01', label: locale === 'hi' ? 'वार्ड 01' : 'Ward 01' },
              { value: '02', label: locale === 'hi' ? 'वार्ड 02' : 'Ward 02' },
              { value: '04', label: locale === 'hi' ? 'वार्ड 04' : 'Ward 04' },
              { value: '07', label: locale === 'hi' ? 'वार्ड 07' : 'Ward 07' },
              { value: '08', label: locale === 'hi' ? 'वार्ड 08' : 'Ward 08' },
            ]}
            size="sm"
          />
        </Box>
        <Box w={{ base: 'full', sm: '170px' }}>
          <SelectField
            label={locale === 'hi' ? 'प्राथमिकता' : 'Priority'}
            value={priorityFilter}
            onChange={(val) => {
              setPriorityFilter(val);
              setPage(1);
            }}
            options={[
              { value: 'ALL', label: locale === 'hi' ? 'सभी प्राथमिकताएँ' : 'All Priorities' },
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
          title={locale === 'hi' ? 'प्रस्ताव सूची लोड नहीं हो सकी' : 'Could not load approvals'}
          description={locale === 'hi' ? 'कृपया पुनः प्रयास करें।' : 'Please try again.'}
          onRetry={() => query.refetch()}
        />
      ) : null}

      {mocksReady && !query.isLoading && !query.isError ? (
        pagedItems.length === 0 ? (
          <EmptyState
            title={locale === 'hi' ? 'कोई प्रस्ताव नहीं मिला' : 'No proposals found'}
            description={
              locale === 'hi'
                ? 'खोज या स्थिति टैब बदलकर पुनः देखें।'
                : 'Try adjusting your search query or status tab.'
            }
          />
        ) : (
          <Stack gap="4">
            {/* Desktop Table */}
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
                      {locale === 'hi' ? 'प्रस्ताव शीर्षक' : 'Proposal Title'}
                    </Table.ColumnHeader>
                    <Table.ColumnHeader color="#111827" fontWeight="700">{locale === 'hi' ? 'वार्ड' : 'Ward'}</Table.ColumnHeader>
                    <Table.ColumnHeader color="#111827" fontWeight="700">{locale === 'hi' ? 'लागत' : 'Cost'}</Table.ColumnHeader>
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
                        {item.code}
                      </Table.Cell>
                      <Table.Cell>
                        <Stack gap="0.5">
                          <Text fontWeight="600" color="#111827" fontSize="0.9375rem">
                            {item.title[locale]}
                          </Text>
                          <Text fontSize="0.8125rem" color="#64748B">
                            {item.submittedBy[locale]} • {item.submittedDateLabel[locale]}
                          </Text>
                        </Stack>
                      </Table.Cell>
                      <Table.Cell color="#111827">
                        {locale === 'hi' ? `वार्ड ${item.wardNumber}` : `Ward ${item.wardNumber}`}
                      </Table.Cell>
                      <Table.Cell fontWeight="700" color="#111827">
                        {item.amountFormatted}
                      </Table.Cell>
                      <Table.Cell>
                        <SarpanchStatusBadge
                          tone={
                            item.status === 'APPROVED'
                              ? 'approved'
                              : item.status === 'RETURNED'
                                ? 'returned'
                                : 'pending'
                          }
                          label={
                            item.status === 'APPROVED'
                              ? locale === 'hi'
                                ? 'स्वीकृत'
                                : 'Approved'
                              : item.status === 'RETURNED'
                                ? locale === 'hi'
                                  ? 'वापस भेजा'
                                  : 'Returned'
                                : locale === 'hi'
                                  ? 'लंबित'
                                  : 'Pending'
                          }
                        />
                      </Table.Cell>
                      <Table.Cell textAlign="end" pe="5">
                        <AppLinkButton
                          href={ROUTES.SARPANCH.APPROVAL_DETAIL(item.id)}
                          variant="primary"
                          size="sm"
                        >
                          {locale === 'hi' ? 'प्रस्ताव खोलें' : 'Open'}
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
                          {item.code}
                        </Text>
                        <SarpanchStatusBadge
                          tone={
                            item.status === 'APPROVED'
                              ? 'approved'
                              : item.status === 'RETURNED'
                                ? 'returned'
                                : 'pending'
                          }
                          label={
                            item.status === 'APPROVED'
                              ? locale === 'hi'
                                ? 'स्वीकृत'
                                : 'Approved'
                              : item.status === 'RETURNED'
                                ? locale === 'hi'
                                  ? 'वापस भेजा'
                                  : 'Returned'
                                : locale === 'hi'
                                  ? 'लंबित'
                                  : 'Pending'
                          }
                        />
                      </HStack>

                      <Text fontSize="1rem" fontWeight="600" color="#111827">
                        {item.title[locale]}
                      </Text>

                      <Text fontSize="0.875rem" color="#111827">
                        {item.submittedBy[locale]} • {item.submittedDateLabel[locale]} •{' '}
                        {locale === 'hi' ? `वार्ड ${item.wardNumber}` : `Ward ${item.wardNumber}`} •{' '}
                        <Text as="span" fontWeight="700" color="#111827">
                          {item.amountFormatted}
                        </Text>
                      </Text>
                    </Stack>

                    <AppLinkButton
                      href={ROUTES.SARPANCH.APPROVAL_DETAIL(item.id)}
                      variant="primary"
                      size="sm"
                    >
                      {locale === 'hi' ? 'प्रस्ताव खोलें' : 'Open Proposal'}
                    </AppLinkButton>
                  </Flex>
                </BaseCard>
              ))}
            </Stack>

            <Pagination
              page={page}
              totalItems={filteredItems.length}
              pageSize={pageSize}
              onPageChange={setPage}
            />
          </Stack>
        )
      ) : null}
    </Stack>
  );
}

export function SarpanchApprovalDetailView({ id }: { id: string }) {
  const locale = useLocale() as AppLocale;
  const mocksReady = useMocksReady();
  const queryClient = useQueryClient();
  const [remarks, setRemarks] = useState('');
  const [remarkError, setRemarkError] = useState<string | null>(null);
  const [previewDoc, setPreviewDoc] = useState<SarpanchProposalDoc | null>(null);
  const [confirmDecision, setConfirmDecision] = useState<'APPROVED' | 'RETURNED' | null>(null);

  const query = useQuery({
    queryKey: QUERY_KEYS.userScoped.sarpanchApprovalDetail(id),
    queryFn: () => sarpanchService.getApprovalDetail(id),
    enabled: mocksReady,
  });

  const decisionMutation = useMutation({
    mutationFn: (decision: 'APPROVED' | 'RETURNED') =>
      sarpanchService.decideApproval(id, { decision, remarks: remarks.trim() }),
    onSuccess: (updated) => {
      setRemarks('');
      setRemarkError(null);
      void queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.userScoped.sarpanchApprovalDetail(id),
      });
      void queryClient.invalidateQueries({ queryKey: ['user-scoped', 'sarpanch'] });
      if (updated.status === 'APPROVED') {
        notify.success({
          title: locale === 'hi' ? 'प्रस्ताव स्वीकृत किया गया' : 'Proposal Approved',
        });
      } else {
        notify.info({
          title: locale === 'hi' ? 'प्रस्ताव सचिव को वापस भेजा गया' : 'Proposal Returned to Sachiv',
        });
      }
    },
  });

  const handleDecision = (decision: 'APPROVED' | 'RETURNED') => {
    if (decision === 'RETURNED' && remarks.trim().length < 5) {
      setRemarkError(
        locale === 'hi'
          ? 'वापस भेजने के लिए कम से कम 5 अक्षरों का कारण लिखना अनिवार्य है।'
          : 'A reason of at least 5 characters is required to return a proposal.',
      );
      return;
    }
    setRemarkError(null);
    setConfirmDecision(decision);
  };

  const proposal = query.data;

  return (
    <Stack gap={{ base: '5', md: '6' }}>
      <Flex justifyContent="space-between" alignItems="center" gap="3" flexWrap="wrap">
        <Stack gap="1">
          <Text fontSize="0.8125rem" fontWeight="600" color="#0F3D6E">
            GPDP / {locale === 'hi' ? 'अनुमोदन कतार' : 'Approvals'} / {proposal?.code ?? id}
          </Text>
          <Text
            as="h1"
            fontSize={{ base: '1.375rem', md: '1.75rem' }}
            fontWeight="700"
            color="#111827"
          >
            {proposal?.title[locale] ?? (locale === 'hi' ? 'प्रस्ताव निर्णय' : 'Proposal Decision')}
          </Text>
        </Stack>

        <AppLinkButton
          href={ROUTES.SARPANCH.APPROVALS}
          variant="outline"
          size="sm"
          startIcon={<LuArrowLeft size={15} strokeWidth={ICON_STROKE_WIDTH} />}
        >
          {locale === 'hi' ? 'कतार में लौटें' : 'Back to Queue'}
        </AppLinkButton>
      </Flex>

      {!mocksReady || query.isLoading ? <CardSkeleton count={4} /> : null}
      {query.isError ? (
        <ErrorState
          title={locale === 'hi' ? 'प्रस्ताव विवरण नहीं मिला' : 'Proposal details unavailable'}
          description={locale === 'hi' ? 'कृपया पुनः प्रयास करें।' : 'Please try again.'}
          onRetry={() => query.refetch()}
        />
      ) : null}

      {proposal ? (
        <>
          <SarpanchAlertStrip tone="warning">
            {locale === 'hi'
              ? 'यदि प्रस्ताव वापस भेजा जाए तो कारण लिखना आवश्यक होगा। स्वीकृति के बाद कार्य आदेश सचिव द्वारा जारी होगा।'
              : 'Remarks are required when returning a proposal for revision. Once approved, Sachiv issues the formal work order.'}
          </SarpanchAlertStrip>

          <Grid
            templateColumns={{ base: 'repeat(2, minmax(0, 1fr))', lg: 'repeat(4, minmax(0, 1fr))' }}
            gap={{ base: '3.5', md: '5' }}
          >
            <SarpanchStatCard
              label={locale === 'hi' ? 'प्रस्तावित लागत' : 'Estimated Cost'}
              value={proposal.amountFormatted}
              icon={<LuIndianRupee size={22} strokeWidth={ICON_STROKE_WIDTH} />}
              tone="amber"
            />
            <SarpanchStatCard
              label={locale === 'hi' ? 'वार्ड' : 'Ward'}
              value={
                locale === 'hi' ? `वार्ड ${proposal.wardNumber}` : `Ward ${proposal.wardNumber}`
              }
              icon={<LuMapPin size={22} strokeWidth={ICON_STROKE_WIDTH} />}
              tone="blue"
            />
            <SarpanchStatCard
              label={locale === 'hi' ? 'अनुमानित अवधि' : 'Est. Duration'}
              value={
                locale === 'hi' ? `${proposal.durationDays} दिन` : `${proposal.durationDays} days`
              }
              icon={<LuCalendar size={22} strokeWidth={ICON_STROKE_WIDTH} />}
              tone="purple"
            />
            <SarpanchStatCard
              label={locale === 'hi' ? 'दस्तावेज़' : 'Documents'}
              value={proposal.documents.length}
              icon={<LuFileText size={22} strokeWidth={ICON_STROKE_WIDTH} />}
              tone="blue"
            />
          </Grid>

          <Grid templateColumns={{ base: '1fr', lg: '3fr 2fr' }} gap="5">
            {/* Left: Proposal Summary + Documents */}
            <Stack gap="5">
              <BaseCard bg="#FFFFFF" borderColor="#E7EDF3" borderRadius="18px">
                <Stack gap="3">
                  <HStack justifyContent="space-between" flexWrap="wrap" gap="2">
                    <Text fontSize="1.0625rem" fontWeight="700" color="#111827">
                      {locale === 'hi' ? 'प्रस्ताव विवरण' : 'Proposal Details'}
                    </Text>
                    <SarpanchStatusBadge
                      tone={
                        proposal.status === 'APPROVED'
                          ? 'approved'
                          : proposal.status === 'RETURNED'
                            ? 'returned'
                            : 'pending'
                      }
                      label={
                        proposal.status === 'APPROVED'
                          ? locale === 'hi'
                            ? 'स्वीकृत'
                            : 'Approved'
                          : proposal.status === 'RETURNED'
                            ? locale === 'hi'
                              ? 'वापस भेजा'
                              : 'Returned'
                            : locale === 'hi'
                              ? 'निर्णय लंबित'
                              : 'Pending Decision'
                      }
                    />
                  </HStack>

                  <Text fontSize="0.9375rem" color="#111827" lineHeight="1.6">
                    {proposal.summary[locale]}
                  </Text>

                  <Box
                    p="3"
                    borderRadius="12px"
                    bg="#EBF2F9"
                    borderWidth="1px"
                    borderColor="#DCE5EE"
                  >
                    <Text fontSize="0.8125rem" fontWeight="700" color="#0F3D6E">
                      {locale === 'hi' ? 'सौंपा गया नोट' : 'Submission Note'}
                    </Text>
                    <Text fontSize="0.875rem" color="#111827">
                      {proposal.assignedNote[locale]}
                    </Text>
                  </Box>
                </Stack>
              </BaseCard>

              <BaseCard bg="#FFFFFF" borderColor="#E7EDF3" borderRadius="18px">
                <Stack gap="3">
                  <Text fontSize="1.0625rem" fontWeight="700" color="#111827">
                    {locale === 'hi' ? 'संलग्न दस्तावेज़' : 'Attached Documents'}
                  </Text>
                  <Stack gap="2.5">
                    {proposal.documents.map((doc) => (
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
                        flexWrap="wrap"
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

                        <HStack gap="2">
                          <AppButton
                            type="button"
                            variant="outline"
                            size="sm"
                            startIcon={<LuEye size={14} strokeWidth={ICON_STROKE_WIDTH} />}
                            onClick={() => setPreviewDoc(doc)}
                          >
                            {locale === 'hi' ? 'देखें' : 'Preview'}
                          </AppButton>
                          <Box asChild>
                            <a
                              href={doc.url}
                              download
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '4px',
                                padding: '6px 12px',
                                borderRadius: '10px',
                                border: '1px solid #DCE5EE',
                                fontSize: '0.8125rem',
                                fontWeight: 600,
                                color: '#0F3D6E',
                                textDecoration: 'none',
                              }}
                            >
                              <LuDownload size={14} strokeWidth={ICON_STROKE_WIDTH} />
                              <span>{locale === 'hi' ? 'डाउनलोड' : 'Download'}</span>
                            </a>
                          </Box>
                        </HStack>
                      </Flex>
                    ))}
                  </Stack>
                </Stack>
              </BaseCard>
            </Stack>

            {/* Right: Decision Form + History */}
            <Stack gap="5">
              <BaseCard bg="#FFFFFF" borderColor="#E7EDF3" borderRadius="18px">
                <Stack gap="3.5">
                  <Text fontSize="1.0625rem" fontWeight="700" color="#111827">
                    {locale === 'hi' ? 'सरपंच निर्णय' : 'Sarpanch Decision'}
                  </Text>

                  <TextareaField
                    label={locale === 'hi' ? 'टिप्पणी / कारण' : 'Remarks / Reason'}
                    placeholder={
                      locale === 'hi'
                        ? 'स्वीकृति नोट या संशोधन हेतु कारण लिखें...'
                        : 'Write approval remarks or revision reason...'
                    }
                    value={remarks}
                    onChange={(e) => {
                      setRemarks(e.target.value);
                      if (remarkError) setRemarkError(null);
                    }}
                    error={remarkError ?? undefined}
                  />

                  <HStack gap="2.5" flexWrap="wrap">
                    <AppButton
                      type="button"
                      variant="primary"
                      disabled={proposal.status !== 'PENDING'}
                      loading={decisionMutation.isPending}
                      startIcon={<LuCircleCheck size={16} strokeWidth={ICON_STROKE_WIDTH} />}
                      onClick={() => handleDecision('APPROVED')}
                    >
                      {locale === 'hi' ? 'स्वीकृत करें' : 'Approve'}
                    </AppButton>
                    <AppButton
                      type="button"
                      variant="outline"
                      disabled={proposal.status !== 'PENDING'}
                      loading={decisionMutation.isPending}
                      startIcon={<LuRotateCcw size={16} strokeWidth={ICON_STROKE_WIDTH} />}
                      onClick={() => handleDecision('RETURNED')}
                    >
                      {locale === 'hi' ? 'सचिव को लौटाएँ' : 'Return to Sachiv'}
                    </AppButton>
                  </HStack>
                  {proposal.status !== 'PENDING' ? (
                    <Text fontSize="0.8125rem" color="#64748B">
                      {locale === 'hi'
                        ? 'इस प्रस्ताव पर निर्णय पहले ही दर्ज किया जा चुका है।'
                        : 'A decision has already been recorded for this proposal.'}
                    </Text>
                  ) : null}
                </Stack>
              </BaseCard>

              <BaseCard bg="#FFFFFF" borderColor="#E7EDF3" borderRadius="18px">
                <Stack gap="3">
                  <Text fontSize="1.0625rem" fontWeight="700" color="#111827">
                    {locale === 'hi' ? 'प्रस्ताव इतिहास' : 'Proposal History'}
                  </Text>
                  <Stack gap="2.5">
                    {proposal.history.map((hist) => (
                      <Box
                        key={hist.id}
                        p="3"
                        borderRadius="12px"
                        bg="#EBF2F9"
                        borderWidth="1px"
                        borderColor="#E7EDF3"
                      >
                        <Flex justifyContent="space-between" alignItems="center" gap="2" mb="1">
                          <Text fontSize="0.875rem" fontWeight="700" color="#111827">
                            {hist.title[locale]}
                          </Text>
                          <SarpanchStatusBadge tone={hist.tone} label={hist.statusLabel[locale]} />
                        </Flex>
                        <Text fontSize="0.75rem" color="#64748B">
                          {hist.timestampLabel[locale]}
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

      <ConfirmDialog
        open={Boolean(confirmDecision)}
        onOpenChange={(open) => {
          if (!open) setConfirmDecision(null);
        }}
        title={
          confirmDecision === 'APPROVED'
            ? locale === 'hi'
              ? 'प्रस्ताव स्वीकृति की पुष्टि'
              : 'Confirm Proposal Approval'
            : locale === 'hi'
              ? 'प्रस्ताव वापस भेजने की पुष्टि'
              : 'Confirm Return to Sachiv'
        }
        description={
          confirmDecision === 'APPROVED'
            ? locale === 'hi'
              ? 'क्या आप इस प्रस्ताव को स्वीकृत करना चाहती हैं? स्वीकृति के बाद सचिव कार्य प्रारंभ कर सकेंगे।'
              : 'Approve this proposal so Sachiv can proceed with work execution?'
            : locale === 'hi'
              ? 'क्या आप इस प्रस्ताव को संशोधन कारण सहित सचिव को लौटाना चाहती हैं?'
              : 'Return this proposal to Sachiv along with your revision remarks?'
        }
        confirmLabel={
          confirmDecision === 'APPROVED'
            ? locale === 'hi'
              ? 'हाँ, स्वीकृत करें'
              : 'Yes, Approve'
            : locale === 'hi'
              ? 'हाँ, लौटाएँ'
              : 'Yes, Return'
        }
        cancelLabel={locale === 'hi' ? 'रद्द करें' : 'Cancel'}
        danger={confirmDecision === 'RETURNED'}
        onConfirm={() => {
          if (confirmDecision) {
            decisionMutation.mutate(confirmDecision);
          }
          setConfirmDecision(null);
        }}
      />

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
