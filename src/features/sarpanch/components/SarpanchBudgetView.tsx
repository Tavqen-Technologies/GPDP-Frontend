import { Box, Flex, Grid, HStack, Stack, Text } from '@chakra-ui/react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { LuTriangleAlert, LuArrowLeft, LuArrowRight, LuChartPie, LuCircleCheck, LuIndianRupee, LuSend, LuWallet } from 'react-icons/lu';
import { useLocale } from '@/i18n/I18nContext';
import { useState } from 'react';
import { BaseCard } from '@/components/cards/base-card';
import { ErrorState } from '@/components/feedback/error-state';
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
  const [fy, setFy] = useState('2026-27');
  const [category, setCategory] = useState('ALL');

  const query = useQuery({
    queryKey: [QUERY_KEYS.userScoped.sarpanchBudget(fy), category],
    queryFn: () => sarpanchService.getBudget(fy, category),
    enabled: mocksReady,
  });

  const data = query.data;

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
                { value: 'bh-1', label: locale === 'hi' ? 'सड़क और नाली' : 'Roads & Drains' },
                { value: 'bh-2', label: locale === 'hi' ? 'पेयजल व्यवस्था' : 'Drinking Water' },
                {
                  value: 'bh-3',
                  label: locale === 'hi' ? 'स्वच्छता व प्रकाश' : 'Sanitation & Lights',
                },
                { value: 'bh-4', label: locale === 'hi' ? 'विद्यालय व भवन' : 'School & Bhavan' },
              ]}
              size="sm"
            />
          </Box>
          <AppLinkButton href={ROUTES.SARPANCH.BUDGET_RECONCILIATION} variant="primary" size="sm">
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
                  {data.heads.map((head) => (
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
                  ))}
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
                {data.reconciliations.map((rec) => (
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
                ))}
              </Stack>
            </Stack>
          </BaseCard>
        </>
      ) : null}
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
