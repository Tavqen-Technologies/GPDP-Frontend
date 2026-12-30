import { Box, Flex, Grid, HStack, Stack, Text } from '@chakra-ui/react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { LuTriangleAlert, LuArrowLeft, LuArrowRight, LuChartPie, LuCircleCheck, LuIndianRupee, LuSend, LuWallet } from 'react-icons/lu';
import { useLocale } from '@/i18n/I18nContext';
import { useState } from 'react';
import { BaseCard } from '@/components/cards/base-card';
import { EmptyState } from '@/components/feedback/empty-state';
import { ErrorState } from '@/components/feedback/error-state';
import { AppModal } from '@/components/feedback/modal';
import { CardSkeleton } from '@/components/feedback/skeletons';
import { notify } from '@/components/feedback/toast';
import { DateField } from '@/components/forms/date-field';
import { SelectField } from '@/components/forms/select-field';
import { TextField } from '@/components/forms/text-field';
import { TextareaField } from '@/components/forms/textarea-field';
import { AppButton, AppLinkButton } from '@/components/ui/button';
import { ROUTES } from '@/config/routes.config';
import { QUERY_KEYS } from '@/lib/query-keys';
import { useMocksReady } from '@/mocks/MockProvider';
import { ICON_STROKE_WIDTH } from '@/theme';
import type { AppLocale } from '@/types';
import { sarpanchService } from '../services/sarpanch.service';
import { SarpanchBudgetDonutChart, SarpanchProgressBar } from './SarpanchCharts';
import { SarpanchAlertStrip, SarpanchStatCard, SarpanchStatusBadge } from './SarpanchPrimitives';

export function SarpanchBudgetOverviewView() {
  const locale = useLocale() as AppLocale;
  const mocksReady = useMocksReady();
  const queryClient = useQueryClient();
  const [fy, setFy] = useState('2026-27');
  const [category, setCategory] = useState('ALL');

  const [budgetModalOpen, setBudgetModalOpen] = useState(false);
  const [budTitle, setBudTitle] = useState('');
  const [budHeadId, setBudHeadId] = useState('bh-roads');
  const [budFunding, setBudFunding] = useState('15th Finance Commission');
  const [budAmount, setBudAmount] = useState('');
  const [budWard, setBudWard] = useState('ALL');
  const [budTenderRef, setBudTenderRef] = useState('');
  const [budDesc, setBudDesc] = useState('');

  const [tenderModalOpen, setTenderModalOpen] = useState(false);
  const [tndTitle, setTndTitle] = useState('');
  const [tndCategory, setTndCategory] = useState('Civil Work');
  const [tndWard, setTndWard] = useState('01');
  const [tndCost, setTndCost] = useState('');
  const [tndContractor, setTndContractor] = useState('');
  const [tndBudgetId, setTndBudgetId] = useState('');

  const [expenseModalOpen, setExpenseModalOpen] = useState(false);
  const [expBudgetId, setExpBudgetId] = useState('');
  const [expDesc, setExpDesc] = useState('');
  const [expAmount, setExpAmount] = useState('');
  const [expBillRef, setExpBillRef] = useState('');
  const [expDate, setExpDate] = useState(new Date().toISOString().slice(0, 10));

  const query = useQuery({
    queryKey: [QUERY_KEYS.userScoped.sarpanchBudget(fy), category],
    queryFn: () => sarpanchService.getBudget(fy, category),
    enabled: mocksReady,
  });

  const invalidateBudget = () => {
    void queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.userScoped.sarpanchBudget(fy)] });
    void queryClient.invalidateQueries({ queryKey: ['user-scoped', 'sarpanch', 'dashboard'] });
    void queryClient.invalidateQueries({ queryKey: ['public'] });
  };

  const createBudgetMutation = useMutation({
    mutationFn: () =>
      sarpanchService.createBudgetAllocation({
        financialYear: fy,
        title: budTitle.trim(),
        headId: budHeadId,
        fundingSource: budFunding.trim(),
        proposedAmountLakhs: Number(budAmount),
        wardNumber: budWard,
        tenderRef: budTenderRef.trim() || undefined,
        description: budDesc.trim(),
      }),
    onSuccess: () => {
      invalidateBudget();
      setBudgetModalOpen(false);
      setBudTitle('');
      setBudAmount('');
      setBudTenderRef('');
      setBudDesc('');
      notify.success({ title: locale === 'hi' ? 'बजट प्रस्ताव सहेजा गया' : 'Budget proposal created' });
    },
    onError: () => {
      notify.error({ title: locale === 'hi' ? 'बजट प्रस्ताव विफल रहा' : 'Failed to create budget proposal' });
    },
  });

  const decideBudgetMutation = useMutation({
    mutationFn: ({ id, decision }: { id: string; decision: 'APPROVED' | 'REJECTED' }) =>
      sarpanchService.decideBudgetAllocation(id, { decision }),
    onSuccess: () => {
      invalidateBudget();
      notify.success({ title: locale === 'hi' ? 'बजट स्थिति अद्यतन हुई' : 'Budget status updated' });
    },
  });

  const createTenderMutation = useMutation({
    mutationFn: () =>
      sarpanchService.createTender({
        financialYear: fy,
        title: tndTitle.trim(),
        workCategory: tndCategory.trim(),
        wardNumber: tndWard,
        estimatedCostLakhs: Number(tndCost),
        contractorName: tndContractor.trim() || undefined,
        linkedBudgetId: tndBudgetId || undefined,
      }),
    onSuccess: () => {
      invalidateBudget();
      setTenderModalOpen(false);
      setTndTitle('');
      setTndCost('');
      setTndContractor('');
      notify.success({ title: locale === 'hi' ? 'निविदा / कार्य आदेश सहेजा गया' : 'Tender / Work Order saved' });
    },
  });

  const createExpenseMutation = useMutation({
    mutationFn: () =>
      sarpanchService.createExpenditure({
        financialYear: fy,
        budgetId: expBudgetId,
        description: expDesc.trim(),
        amountLakhs: Number(expAmount),
        billRefNo: expBillRef.trim(),
        transactionDate: expDate,
      }),
    onSuccess: () => {
      invalidateBudget();
      setExpenseModalOpen(false);
      setExpDesc('');
      setExpAmount('');
      setExpBillRef('');
      notify.success({ title: locale === 'hi' ? 'व्यय प्रविष्टि सहेजी गई' : 'Expenditure recorded' });
    },
    onError: () => {
      notify.error({ title: locale === 'hi' ? 'व्यय प्रविष्टि विफल रही (बिल संख्या जांचें)' : 'Failed to record expenditure (check bill ref)' });
    },
  });

  const decideExpenseMutation = useMutation({
    mutationFn: ({ id, decision }: { id: string; decision: 'APPROVED' | 'REJECTED' }) =>
      sarpanchService.decideExpenditure(id, { decision }),
    onSuccess: () => {
      invalidateBudget();
      notify.success({ title: locale === 'hi' ? 'व्यय स्थिति अद्यतन हुई' : 'Expenditure status updated' });
    },
  });

  const data = query.data;
  const approvedAllocations = (data?.allocations ?? []).filter((a) => a.status === 'APPROVED');

  return (
    <Stack gap={{ base: '5', md: '6' }}>
      <Flex justifyContent="space-between" alignItems="flex-end" gap="4" flexWrap="wrap">
        <Stack gap="1">
          <Text fontSize="0.8125rem" fontWeight="600" color="#0F3D6E">
            GPDP / {locale === 'hi' ? 'बजट समीक्षा' : 'Budget Review'}
          </Text>
          <Text
            as="h1"
            fontSize={{ base: '1.375rem', md: '1.75rem' }}
            fontWeight="700"
            color="#111827"
          >
            {locale === 'hi' ? 'बजट और मिलान समीक्षा' : 'Budget & Expenditure Review'}
          </Text>
          <Text fontSize="0.9375rem" color="#111827">
            {locale === 'hi'
              ? 'वित्तीय वर्ष के मद-वार आवंटन, व्यय अनुपात और बिल मिलान देखें।'
              : 'Track annual allocation, head-wise spending, and bill reconciliation.'}
          </Text>
        </Stack>

        <HStack gap="2.5" alignItems="flex-end" flexWrap="wrap">
          <Box w="145px">
            <SelectField
              label={locale === 'hi' ? 'वित्तीय वर्ष' : 'Financial Year'}
              value={fy}
              onChange={setFy}
              options={[
                { value: '2026-27', label: '2026-27' },
                { value: '2025-26', label: '2025-26' },
              ]}
              size="sm"
            />
          </Box>
          <Box w="185px">
            <SelectField
              label={locale === 'hi' ? 'मद / श्रेणी' : 'Budget Head'}
              value={category}
              onChange={setCategory}
              options={[
                { value: 'ALL', label: locale === 'hi' ? 'सभी मद' : 'All Heads' },
                { value: 'bh-water', label: locale === 'hi' ? 'जल आपूर्ति' : 'Water Supply' },
                { value: 'bh-roads', label: locale === 'hi' ? 'सड़कें' : 'Roads' },
                { value: 'bh-edu', label: locale === 'hi' ? 'शिक्षा' : 'Education' },
                { value: 'bh-san', label: locale === 'hi' ? 'स्वच्छता' : 'Sanitation' },
                { value: 'bh-drain', label: locale === 'hi' ? 'जल निकासी विकास' : 'Drainage Development' },
                { value: 'bh-light', label: locale === 'hi' ? 'स्ट्रीट लाइटिंग' : 'Street Lighting' },
                { value: 'bh-infra', label: locale === 'hi' ? 'ग्रामीण बुनियादी ढांचा' : 'Rural Infrastructure' },
                { value: 'bh-mgnrega', label: locale === 'hi' ? 'मनरेगा कार्य' : 'MGNREGA Works' },
                { value: 'bh-health', label: locale === 'hi' ? 'स्वास्थ्य सेवाएँ' : 'Healthcare' },
              ]}
              size="sm"
            />
          </Box>
          <AppButton size="sm" variant="primary" onClick={() => setBudgetModalOpen(true)}>
            {locale === 'hi' ? '+ बजट जोड़ें' : '+ Add Budget'}
          </AppButton>
          <AppButton size="sm" variant="outline" onClick={() => setTenderModalOpen(true)}>
            {locale === 'hi' ? '+ निविदा' : '+ Add Tender'}
          </AppButton>
          <AppButton
            size="sm"
            variant="outline"
            disabled={approvedAllocations.length === 0}
            onClick={() => {
              setExpBudgetId(approvedAllocations[0]?.id ?? '');
              setExpenseModalOpen(true);
            }}
          >
            {locale === 'hi' ? '+ व्यय दर्ज करें' : '+ Record Expense'}
          </AppButton>
          <AppLinkButton href={ROUTES.SARPANCH.BUDGET_RECONCILIATION} variant="ghost" size="sm">
            {locale === 'hi' ? 'मिलान अनुरोध' : 'Reconciliation'}
          </AppLinkButton>
        </HStack>
      </Flex>

      {!mocksReady || query.isLoading ? <CardSkeleton count={4} /> : null}
      {query.isError ? (
        <ErrorState
          title={locale === 'hi' ? 'बजट विवरण लोड नहीं हो सका' : 'Could not load budget'}
          description={locale === 'hi' ? 'कृपया पुनः प्रयास करें।' : 'Please try again.'}
          onRetry={() => query.refetch()}
        />
      ) : null}

      {mocksReady && data ? (
        <>
          {data.isOverspent ? (
            <SarpanchAlertStrip tone="warning">
              {locale === 'hi'
                ? `चेतावनी: स्वीकृत बजट (₹${data.sanctionedLakhs} लाख) से अधिक व्यय (₹${data.spentLakhs} लाख) दर्ज हुआ है।`
                : `Overspending Alert: Recognized expenditure (₹${data.spentLakhs}L) exceeds sanctioned budget (₹${data.sanctionedLakhs}L).`}
            </SarpanchAlertStrip>
          ) : null}

          <Grid
            templateColumns={{ base: 'repeat(2, minmax(0, 1fr))', lg: 'repeat(4, minmax(0, 1fr))' }}
            gap={{ base: '3.5', md: '5' }}
          >
            <SarpanchStatCard
              label={locale === 'hi' ? 'स्वीकृत बजट' : 'Sanctioned Budget'}
              value={`₹${data.sanctionedLakhs} ${locale === 'hi' ? 'लाख' : 'L'}`}
              icon={<LuWallet size={22} strokeWidth={ICON_STROKE_WIDTH} />}
              tone="blue"
            />
            <SarpanchStatCard
              label={locale === 'hi' ? 'कुल खर्च' : 'Total Spent'}
              value={`₹${data.spentLakhs} ${locale === 'hi' ? 'लाख' : 'L'}`}
              icon={<LuIndianRupee size={22} strokeWidth={ICON_STROKE_WIDTH} />}
              tone="green"
            />
            <SarpanchStatCard
              label={locale === 'hi' ? 'शेष राशि' : 'Remaining'}
              value={`₹${data.remainingLakhs} ${locale === 'hi' ? 'लाख' : 'L'}`}
              icon={<LuIndianRupee size={22} strokeWidth={ICON_STROKE_WIDTH} />}
              tone="amber"
            />
            <SarpanchStatCard
              label={locale === 'hi' ? 'बजट उपयोग' : 'Utilization'}
              value={`${data.utilizationPercent}%`}
              icon={<LuChartPie size={22} strokeWidth={ICON_STROKE_WIDTH} />}
              tone="purple"
            />
          </Grid>

          <Grid templateColumns={{ base: '1fr', lg: '3fr 2fr' }} gap="5">
            <BaseCard bg="#FFFFFF" borderColor="#E7EDF3" borderRadius="18px">
              <Stack gap="4">
                <Text fontSize="1.0625rem" fontWeight="700" color="#111827">
                  {locale === 'hi' ? 'मद-वार बजट उपयोग' : 'Head-wise Utilization'}
                </Text>
                <Stack gap="4">
                  {data.heads.length === 0 || (data.sanctionedLakhs === 0 && data.allocations.length === 0) ? (
                    <EmptyState
                      title={locale === 'hi' ? 'कोई स्वीकृत बजट आवंटन नहीं' : 'No budget allocations yet'}
                      description={
                        locale === 'hi'
                          ? 'नया बजट प्रस्ताव जोड़ने के लिए "+ बजट जोड़ें" पर क्लिक करें।'
                          : 'Click "+ Add Budget" to create a budget allocation proposal.'
                      }
                    />
                  ) : (
                    data.heads.map((head) => (
                      <Stack key={head.id} gap="1">
                        <SarpanchProgressBar
                          label={head.name[locale]}
                          percent={head.percent}
                          delayed={head.percent >= 80}
                        />
                        <Text fontSize="0.75rem" color="#64748B">
                          {locale === 'hi'
                            ? `खर्च ₹${head.spentLakhs} लाख / स्वीकृत ₹${head.allocatedLakhs} लाख`
                            : `Spent ₹${head.spentLakhs}L of ₹${head.allocatedLakhs}L`}
                        </Text>
                      </Stack>
                    ))
                  )}
                </Stack>
              </Stack>
            </BaseCard>

            <BaseCard bg="#FFFFFF" borderColor="#E7EDF3" borderRadius="18px">
              <Stack gap="3" alignItems="center" justifyContent="center" h="full">
                <Text fontSize="1.0625rem" fontWeight="700" color="#111827">
                  {locale === 'hi' ? 'खर्च बनाम शेष' : 'Spent vs Remaining'}
                </Text>
                <SarpanchBudgetDonutChart
                  percent={data.utilizationPercent}
                  spentLabel={
                    locale === 'hi' ? `खर्च ₹${data.spentLakhs} लाख` : `Spent ₹${data.spentLakhs}L`
                  }
                  remainingLabel={
                    locale === 'hi'
                      ? `शेष ₹${data.remainingLakhs} लाख`
                      : `Remaining ₹${data.remainingLakhs}L`
                  }
                />
              </Stack>
            </BaseCard>
          </Grid>

          <BaseCard bg="#FFFFFF" borderColor="#E7EDF3" borderRadius="18px">
            <Stack gap="3.5">
              <Flex justifyContent="space-between" alignItems="center" gap="2" flexWrap="wrap">
                <HStack gap="2">
                  <LuTriangleAlert size={18} color="#924400" strokeWidth={ICON_STROKE_WIDTH} />
                  <Text fontSize="1.0625rem" fontWeight="700" color="#111827">
                    {locale === 'hi' ? 'बिल और लेखा मिलान अंतर' : 'Billing Reconciliation Items'}
                  </Text>
                </HStack>
                <AppLinkButton
                  href={ROUTES.SARPANCH.BUDGET_RECONCILIATION}
                  variant="ghost"
                  size="sm"
                  endIcon={<LuArrowRight size={14} strokeWidth={ICON_STROKE_WIDTH} />}
                >
                  {locale === 'hi' ? 'मिलान पृष्ठ खोलें' : 'Open Reconciliation'}
                </AppLinkButton>
              </Flex>

              <Stack gap="2.5">
                {data.reconciliations.length === 0 ? (
                  <Text fontSize="0.875rem" color="#64748B">
                    {locale === 'hi' ? 'कोई मिलान अंतर शेष नहीं है।' : 'No pending reconciliation mismatches.'}
                  </Text>
                ) : (
                  data.reconciliations.map((rec) => (
                  <Flex
                    key={rec.id}
                    p="3.5"
                    borderRadius="14px"
                    bg="#FFEDD5"
                    borderWidth="1px"
                    borderColor="#FED7AA"
                    justifyContent="space-between"
                    alignItems="center"
                    gap="3"
                    flexWrap="wrap"
                  >
                    <Stack gap="1">
                      <HStack gap="2" flexWrap="wrap">
                        <Text fontSize="0.8125rem" fontWeight="700" color="#C2410C">
                          {rec.code}
                        </Text>
                        <SarpanchStatusBadge
                          tone={
                            rec.status === 'MISMATCH'
                              ? 'rejected'
                              : rec.status === 'REQUESTED'
                                ? 'pending'
                                : 'completed'
                          }
                          label={
                            rec.status === 'MISMATCH'
                              ? locale === 'hi'
                                ? 'अंतर पाया गया'
                                : 'Mismatch'
                              : rec.status === 'REQUESTED'
                                ? locale === 'hi'
                                  ? 'अनुरोध भेजा गया'
                                  : 'Requested'
                                : locale === 'hi'
                                  ? 'मिलान पूर्ण'
                                  : 'Matched'
                          }
                        />
                      </HStack>
                      <Text fontSize="0.9375rem" fontWeight="700" color="#111827">
                        {rec.headName[locale]}
                      </Text>
                      <Text fontSize="0.8125rem" color="#64748B">
                        {rec.subtitle[locale]} •{' '}
                        {locale === 'hi'
                          ? `अंतर ₹${rec.differenceRupees.toLocaleString('en-IN')}`
                          : `Difference ₹${rec.differenceRupees.toLocaleString('en-IN')}`}
                      </Text>
                    </Stack>

                    <AppLinkButton
                      href={`${ROUTES.SARPANCH.BUDGET_RECONCILIATION}?id=${encodeURIComponent(rec.id)}`}
                      variant="primary"
                      size="sm"
                    >
                      {locale === 'hi' ? 'मिलान अनुरोध भेजें' : 'Request Check'}
                    </AppLinkButton>
                  </Flex>
                )))}
              </Stack>
            </Stack>
          </BaseCard>

          <BaseCard bg="#FFFFFF" borderColor="#E7EDF3" borderRadius="18px">
            <Stack gap="3">
              <Text fontSize="1.0625rem" fontWeight="700" color="#111827">
                {locale === 'hi' ? 'बजट आवंटन एवं अनुमोदन' : 'Budget Allocations & Approvals'}
              </Text>
              {data.allocations.length === 0 ? (
                <Text fontSize="0.875rem" color="#64748B">
                  {locale === 'hi' ? 'इस वित्तीय वर्ष में कोई बजट आवंटन नहीं।' : 'No allocations recorded for this FY.'}
                </Text>
              ) : (
                <Stack gap="2.5">
                  {data.allocations.map((alloc) => (
                    <Flex
                      key={alloc.id}
                      p="3"
                      borderRadius="12px"
                      bg="#F8FAFC"
                      borderWidth="1px"
                      borderColor="#E2E8F0"
                      justifyContent="space-between"
                      alignItems="center"
                      gap="3"
                      flexWrap="wrap"
                    >
                      <Stack gap="0.5">
                        <HStack gap="2">
                          <Text fontSize="0.8125rem" fontWeight="700" color="#0F3D6E">
                            {alloc.code}
                          </Text>
                          <SarpanchStatusBadge
                            tone={
                              alloc.status === 'APPROVED'
                                ? 'approved'
                                : alloc.status === 'REJECTED'
                                  ? 'rejected'
                                  : 'pending'
                            }
                            label={alloc.status}
                          />
                        </HStack>
                        <Text fontWeight="700" color="#111827">{alloc.title}</Text>
                        <Text fontSize="0.8125rem" color="#64748B">
                          {alloc.headName[locale]} • {alloc.fundingSource} •{' '}
                          {locale === 'hi'
                            ? `प्रस्तावित ₹${alloc.proposedAmountLakhs}L / स्वीकृत ₹${alloc.sanctionedAmountLakhs}L`
                            : `Proposed ₹${alloc.proposedAmountLakhs}L / Sanctioned ₹${alloc.sanctionedAmountLakhs}L`}
                        </Text>
                      </Stack>
                      {alloc.status === 'PROPOSED' ? (
                        <HStack gap="2">
                          <AppButton
                            size="sm"
                            variant="primary"
                            loading={decideBudgetMutation.isPending}
                            onClick={() => decideBudgetMutation.mutate({ id: alloc.id, decision: 'APPROVED' })}
                          >
                            {locale === 'hi' ? 'स्वीकृत करें' : 'Approve'}
                          </AppButton>
                          <AppButton
                            size="sm"
                            variant="outline"
                            loading={decideBudgetMutation.isPending}
                            onClick={() => decideBudgetMutation.mutate({ id: alloc.id, decision: 'REJECTED' })}
                          >
                            {locale === 'hi' ? 'अस्वीकृत' : 'Reject'}
                          </AppButton>
                        </HStack>
                      ) : null}
                    </Flex>
                  ))}
                </Stack>
              )}
            </Stack>
          </BaseCard>

          <BaseCard bg="#FFFFFF" borderColor="#E7EDF3" borderRadius="18px">
            <Stack gap="3">
              <Text fontSize="1.0625rem" fontWeight="700" color="#111827">
                {locale === 'hi' ? 'व्यय एवं बिल भुगतान' : 'Expenditures & Bills'}
              </Text>
              {data.expenditures.length === 0 ? (
                <Text fontSize="0.875rem" color="#64748B">
                  {locale === 'hi' ? 'कोई व्यय प्रविष्टि दर्ज नहीं है।' : 'No expenditures recorded yet.'}
                </Text>
              ) : (
                <Stack gap="2.5">
                  {data.expenditures.map((exp) => (
                    <Flex
                      key={exp.id}
                      p="3"
                      borderRadius="12px"
                      bg="#F8FAFC"
                      borderWidth="1px"
                      borderColor="#E2E8F0"
                      justifyContent="space-between"
                      alignItems="center"
                      gap="3"
                      flexWrap="wrap"
                    >
                      <Stack gap="0.5">
                        <HStack gap="2">
                          <Text fontSize="0.8125rem" fontWeight="700" color="#0F3D6E">
                            {exp.code}
                          </Text>
                          <SarpanchStatusBadge
                            tone={
                              exp.approvalStatus === 'APPROVED'
                                ? 'completed'
                                : exp.approvalStatus === 'REJECTED'
                                  ? 'rejected'
                                  : 'pending'
                            }
                            label={`${exp.approvalStatus} · ${exp.paymentStatus}`}
                          />
                        </HStack>
                        <Text fontWeight="700" color="#111827">{exp.description}</Text>
                        <Text fontSize="0.8125rem" color="#64748B">
                          ₹{exp.amountLakhs}L • Bill: {exp.billRefNo} • {exp.transactionDate}
                        </Text>
                      </Stack>
                      {exp.approvalStatus === 'PENDING' ? (
                        <HStack gap="2">
                          <AppButton
                            size="sm"
                            variant="primary"
                            loading={decideExpenseMutation.isPending}
                            onClick={() => decideExpenseMutation.mutate({ id: exp.id, decision: 'APPROVED' })}
                          >
                            {locale === 'hi' ? 'स्वीकृत व भुगतान' : 'Approve & Pay'}
                          </AppButton>
                          <AppButton
                            size="sm"
                            variant="outline"
                            loading={decideExpenseMutation.isPending}
                            onClick={() => decideExpenseMutation.mutate({ id: exp.id, decision: 'REJECTED' })}
                          >
                            {locale === 'hi' ? 'अस्वीकृत' : 'Reject'}
                          </AppButton>
                        </HStack>
                      ) : null}
                    </Flex>
                  ))}
                </Stack>
              )}
            </Stack>
          </BaseCard>
        </>
      ) : null}

      <AppModal
        open={budgetModalOpen}
        onOpenChange={setBudgetModalOpen}
        title={locale === 'hi' ? 'नया बजट आवंटन प्रस्ताव' : 'Add Budget Allocation Proposal'}
      >
        <Stack gap="3">
          <TextField
            label={locale === 'hi' ? 'बजट शीर्षक' : 'Budget Title'}
            value={budTitle}
            onChange={(e) => setBudTitle(e.target.value)}
          />
          <SelectField
            label={locale === 'hi' ? 'बजट मद' : 'Budget Head'}
            value={budHeadId}
            onChange={setBudHeadId}
            options={(data?.heads ?? []).map((h) => ({ value: h.id, label: h.name[locale] }))}
          />
          <TextField
            type="number"
            label={locale === 'hi' ? 'प्रस्तावित राशि (लाख ₹)' : 'Proposed Amount (Lakhs ₹)'}
            value={budAmount}
            onChange={(e) => setBudAmount(e.target.value)}
          />
          <TextField
            label={locale === 'hi' ? 'वित्तपोषण स्रोत' : 'Funding Source'}
            value={budFunding}
            onChange={(e) => setBudFunding(e.target.value)}
          />
          <TextField
            label={locale === 'hi' ? 'वार्ड' : 'Ward'}
            value={budWard}
            onChange={(e) => setBudWard(e.target.value)}
          />
          <TextField
            label={locale === 'hi' ? 'निविदा / कार्य संदर्भ (वैकल्पिक)' : 'Tender / Work Order Ref (Optional)'}
            value={budTenderRef}
            onChange={(e) => setBudTenderRef(e.target.value)}
          />
          <TextareaField
            label={locale === 'hi' ? 'विवरण' : 'Description'}
            value={budDesc}
            onChange={(e) => setBudDesc(e.target.value)}
          />
          <HStack justifyContent="flex-end" gap="2">
            <AppButton variant="outline" onClick={() => setBudgetModalOpen(false)}>
              {locale === 'hi' ? 'रद्द करें' : 'Cancel'}
            </AppButton>
            <AppButton
              variant="primary"
              loading={createBudgetMutation.isPending}
              disabled={budTitle.trim().length < 3 || Number(budAmount) <= 0}
              onClick={() => createBudgetMutation.mutate()}
            >
              {locale === 'hi' ? 'प्रस्ताव सहेजें' : 'Submit Proposal'}
            </AppButton>
          </HStack>
        </Stack>
      </AppModal>

      <AppModal
        open={tenderModalOpen}
        onOpenChange={setTenderModalOpen}
        title={locale === 'hi' ? 'निविदा / कार्य आदेश जोड़ें' : 'Add Tender / Work Order'}
      >
        <Stack gap="3">
          <TextField
            label={locale === 'hi' ? 'निविदा शीर्षक' : 'Tender Title'}
            value={tndTitle}
            onChange={(e) => setTndTitle(e.target.value)}
          />
          <TextField
            label={locale === 'hi' ? 'कार्य श्रेणी' : 'Work Category'}
            value={tndCategory}
            onChange={(e) => setTndCategory(e.target.value)}
          />
          <TextField
            type="number"
            label={locale === 'hi' ? 'अनुमानित लागत (लाख ₹)' : 'Estimated Cost (Lakhs ₹)'}
            value={tndCost}
            onChange={(e) => setTndCost(e.target.value)}
          />
          <TextField
            label={locale === 'hi' ? 'वार्ड' : 'Ward'}
            value={tndWard}
            onChange={(e) => setTndWard(e.target.value)}
          />
          <TextField
            label={locale === 'hi' ? 'ठेकेदार विवरण (वैकल्पिक)' : 'Contractor (Optional)'}
            value={tndContractor}
            onChange={(e) => setTndContractor(e.target.value)}
          />
          {approvedAllocations.length > 0 ? (
            <SelectField
              label={locale === 'hi' ? 'संबद्ध बजट (वैकल्पिक)' : 'Linked Budget (Optional)'}
              value={tndBudgetId}
              onChange={setTndBudgetId}
              options={[
                { value: '', label: locale === 'hi' ? 'कोई नहीं' : 'None' },
                ...approvedAllocations.map((a) => ({ value: a.id, label: `${a.code} — ${a.title}` })),
              ]}
            />
          ) : null}
          <HStack justifyContent="flex-end" gap="2">
            <AppButton variant="outline" onClick={() => setTenderModalOpen(false)}>
              {locale === 'hi' ? 'रद्द करें' : 'Cancel'}
            </AppButton>
            <AppButton
              variant="primary"
              loading={createTenderMutation.isPending}
              disabled={tndTitle.trim().length < 3 || Number(tndCost) <= 0}
              onClick={() => createTenderMutation.mutate()}
            >
              {locale === 'hi' ? 'निविदा सहेजें' : 'Save Tender'}
            </AppButton>
          </HStack>
        </Stack>
      </AppModal>

      <AppModal
        open={expenseModalOpen}
        onOpenChange={setExpenseModalOpen}
        title={locale === 'hi' ? 'व्यय दर्ज करें' : 'Record Expenditure'}
      >
        <Stack gap="3">
          <SelectField
            label={locale === 'hi' ? 'स्वीकृत बजट' : 'Approved Budget'}
            value={expBudgetId}
            onChange={setExpBudgetId}
            options={approvedAllocations.map((a) => ({
              value: a.id,
              label: `${a.code} — ${a.title} (₹${a.sanctionedAmountLakhs}L)`,
            }))}
          />
          <TextField
            label={locale === 'hi' ? 'व्यय विवरण' : 'Expense Description'}
            value={expDesc}
            onChange={(e) => setExpDesc(e.target.value)}
          />
          <TextField
            type="number"
            label={locale === 'hi' ? 'राशि (लाख ₹)' : 'Amount (Lakhs ₹)'}
            value={expAmount}
            onChange={(e) => setExpAmount(e.target.value)}
          />
          <TextField
            label={locale === 'hi' ? 'बिल / चालान क्रमांक' : 'Bill / Invoice Ref No'}
            value={expBillRef}
            onChange={(e) => setExpBillRef(e.target.value)}
          />
          <DateField
            label={locale === 'hi' ? 'लेन-देन तिथि' : 'Transaction Date'}
            value={expDate}
            onChange={(e) => setExpDate(e.target.value)}
          />
          <HStack justifyContent="flex-end" gap="2">
            <AppButton variant="outline" onClick={() => setExpenseModalOpen(false)}>
              {locale === 'hi' ? 'रद्द करें' : 'Cancel'}
            </AppButton>
            <AppButton
              variant="primary"
              loading={createExpenseMutation.isPending}
              disabled={!expBudgetId || expDesc.trim().length < 3 || !expBillRef.trim() || Number(expAmount) <= 0}
              onClick={() => createExpenseMutation.mutate()}
            >
              {locale === 'hi' ? 'व्यय सहेजें' : 'Save Expenditure'}
            </AppButton>
          </HStack>
        </Stack>
      </AppModal>
    </Stack>
  );
}

export function SarpanchBudgetReconciliationView({ initialId = 'WB-04' }: { initialId?: string }) {
  const locale = useLocale() as AppLocale;
  const mocksReady = useMocksReady();
  const queryClient = useQueryClient();

  const [subject, setSubject] = useState(
    locale === 'hi' ? 'जल निकासी बिल अंतर का सत्यापन' : 'Verify drainage billing mismatch',
  );
  const [dueDate, setDueDate] = useState('2026-12-22');
  const [reason, setReason] = useState('');

  const query = useQuery({
    queryKey: QUERY_KEYS.userScoped.sarpanchReconciliation(initialId),
    queryFn: () => sarpanchService.getReconciliation(initialId),
    enabled: mocksReady,
  });

  const submitMutation = useMutation({
    mutationFn: (action: 'REQUEST' | 'COMPLETE') =>
      sarpanchService.requestReconciliation({
        id: initialId,
        subject: subject.trim(),
        reason: reason.trim(),
        dueDate,
        action,
      }),
    onSuccess: (_, action) => {
      setReason('');
      void queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.userScoped.sarpanchReconciliation(initialId),
      });
      void queryClient.invalidateQueries({ queryKey: ['user-scoped', 'sarpanch'] });
      notify.success({
        title:
          action === 'COMPLETE'
            ? locale === 'hi'
              ? 'बजट मिलान समीक्षा पूर्ण चिह्नित की गई'
              : 'Reconciliation marked reviewed'
            : locale === 'hi'
              ? 'सचिव को मिलान अनुरोध भेजा गया'
              : 'Reconciliation request submitted',
      });
    },
  });

  const rec = query.data;

  return (
    <Stack gap={{ base: '5', md: '6' }}>
      <Flex justifyContent="space-between" alignItems="center" gap="3" flexWrap="wrap">
        <Stack gap="1">
          <Text fontSize="0.8125rem" fontWeight="600" color="#0F3D6E">
            GPDP / {locale === 'hi' ? 'बजट' : 'Budget'} / {rec?.code ?? initialId}
          </Text>
          <Text
            as="h1"
            fontSize={{ base: '1.375rem', md: '1.75rem' }}
            fontWeight="700"
            color="#111827"
          >
            {locale === 'hi' ? 'मिलान अनुरोध' : 'Reconciliation Request'}
          </Text>
        </Stack>

        <AppLinkButton
          href={ROUTES.SARPANCH.BUDGET}
          variant="outline"
          size="sm"
          startIcon={<LuArrowLeft size={15} strokeWidth={ICON_STROKE_WIDTH} />}
        >
          {locale === 'hi' ? 'बजट पर लौटें' : 'Back to Budget'}
        </AppLinkButton>
      </Flex>

      {!mocksReady || query.isLoading ? <CardSkeleton count={3} /> : null}
      {query.isError ? (
        <ErrorState
          title={locale === 'hi' ? 'मिलान विवरण लोड नहीं हो सका' : 'Could not load reconciliation'}
          description={locale === 'hi' ? 'कृपया पुनः प्रयास करें।' : 'Please try again.'}
          onRetry={() => query.refetch()}
        />
      ) : null}

      {mocksReady && rec ? (
        <>
          <SarpanchAlertStrip tone={rec.status === 'MISMATCH' ? 'warning' : 'info'}>
            {rec.subtitle[locale]} • {rec.periodLabel[locale]}
          </SarpanchAlertStrip>

          <Grid templateColumns={{ base: '1fr', md: 'repeat(3, 1fr)' }} gap="4">
            <SarpanchStatCard
              label={locale === 'hi' ? 'दर्ज लेखा राशि' : 'Recorded Ledger'}
              value={`₹${rec.recordedRupees.toLocaleString('en-IN')}`}
              icon={<LuWallet size={22} strokeWidth={ICON_STROKE_WIDTH} />}
              tone="blue"
            />
            <SarpanchStatCard
              label={locale === 'hi' ? 'प्रस्तुत बिल राशि' : 'Submitted Bills'}
              value={`₹${rec.billedRupees.toLocaleString('en-IN')}`}
              icon={<LuIndianRupee size={22} strokeWidth={ICON_STROKE_WIDTH} />}
              tone="amber"
            />
            <SarpanchStatCard
              label={locale === 'hi' ? 'अंतर राशि' : 'Mismatch Amount'}
              value={`₹${rec.differenceRupees.toLocaleString('en-IN')}`}
              icon={<LuTriangleAlert size={22} strokeWidth={ICON_STROKE_WIDTH} />}
              tone="red"
            />
          </Grid>

          <Grid templateColumns={{ base: '1fr', lg: '3fr 2fr' }} gap="5">
            <BaseCard bg="#FFFFFF" borderColor="#E7EDF3" borderRadius="18px">
              <Stack gap="3.5">
                <Text fontSize="1.0625rem" fontWeight="700" color="#111827">
                  {locale === 'hi' ? 'पंचायत सचिव को अनुरोध' : 'Request to Panchayat Sachiv'}
                </Text>
                <TextField
                  label={locale === 'hi' ? 'विषय' : 'Subject'}
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                />
                <DateField
                  label={locale === 'hi' ? 'अपेक्षित सत्यापन तिथि' : 'Expected Due Date'}
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                />
                <TextareaField
                  label={locale === 'hi' ? 'अंतर का विवरण और निर्देश' : 'Reason & Instructions'}
                  placeholder={
                    locale === 'hi'
                      ? 'जैसे: कृपया वाउचर संख्या और बिल का मिलान कर संशोधित विवरण प्रस्तुत करें।'
                      : 'e.g., Verify voucher numbers and submit corrected reconciliation statement.'
                  }
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                />
                <HStack gap="2.5" flexWrap="wrap">
                  <AppButton
                    type="button"
                    variant="primary"
                    loading={submitMutation.isPending}
                    disabled={reason.trim().length < 5}
                    startIcon={<LuSend size={15} strokeWidth={ICON_STROKE_WIDTH} />}
                    onClick={() => submitMutation.mutate('REQUEST')}
                  >
                    {locale === 'hi' ? 'मिलान अनुरोध भेजें' : 'Submit Request'}
                  </AppButton>
                  <AppButton
                    type="button"
                    variant="outline"
                    loading={submitMutation.isPending}
                    disabled={reason.trim().length < 5}
                    startIcon={<LuCircleCheck size={15} strokeWidth={ICON_STROKE_WIDTH} />}
                    onClick={() => submitMutation.mutate('COMPLETE')}
                  >
                    {locale === 'hi' ? 'समीक्षा पूर्ण मानें' : 'Mark Review Complete'}
                  </AppButton>
                </HStack>
              </Stack>
            </BaseCard>

            <BaseCard bg="#FFFFFF" borderColor="#E7EDF3" borderRadius="18px">
              <Stack gap="3">
                <Text fontSize="1.0625rem" fontWeight="700" color="#111827">
                  {locale === 'hi' ? 'भेजे गए अनुरोध' : 'Submitted Requests'}
                </Text>
                {rec.requests.length === 0 ? (
                  <Text fontSize="0.875rem" color="#64748B">
                    {locale === 'hi'
                      ? 'अभी तक कोई मिलान अनुरोध नहीं भेजा गया है।'
                      : 'No reconciliation requests submitted yet.'}
                  </Text>
                ) : (
                  <Stack gap="2.5">
                    {rec.requests.map((item) => (
                      <Box
                        key={item.id}
                        p="3"
                        borderRadius="12px"
                        bg="#EBF2F9"
                        borderWidth="1px"
                        borderColor="#E7EDF3"
                      >
                        <Text fontSize="0.875rem" fontWeight="700" color="#111827">
                          {item.subject}
                        </Text>
                        <Text fontSize="0.8125rem" color="#111827" mt="1">
                          {item.reason}
                        </Text>
                        <Text fontSize="0.75rem" color="#64748B" mt="1">
                          {locale === 'hi' ? `लक्ष्य तिथि: ${item.dueDate}` : `Due: ${item.dueDate}`}
                        </Text>
                      </Box>
                    ))}
                  </Stack>
                )}
              </Stack>
            </BaseCard>
          </Grid>

          <SarpanchAlertStrip tone="info">
            {locale === 'hi'
              ? 'सरपंच केवल मिलान की जाँच हेतु अनुरोध भेजते हैं; अंतिम लेखा संशोधन सचिव और लेखा प्रणाली द्वारा दर्ज होता है।'
              : 'The Sarpanch initiates discrepancy verification; final ledger edits are recorded by Sachiv.'}
          </SarpanchAlertStrip>
        </>
      ) : null}
    </Stack>
  );
}
