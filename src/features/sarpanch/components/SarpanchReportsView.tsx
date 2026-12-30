import { Box, Flex, Grid, HStack, Stack, Table, Text } from '@chakra-ui/react';
import { useQuery } from '@tanstack/react-query';
import { LuCircleAlert, LuCircleCheck, LuDownload, LuFilePlus2, LuFilter, LuHistory, LuPrinter, LuRotateCcw } from 'react-icons/lu';
import { useLocale } from '@/i18n/I18nContext';
import { useState } from 'react';
import { BaseCard } from '@/components/cards/base-card';
import { ErrorState } from '@/components/feedback/error-state';
import { CardSkeleton } from '@/components/feedback/skeletons';
import { notify } from '@/components/feedback/toast';
import { SelectField } from '@/components/forms/select-field';
import { AppButton, AppLinkButton } from '@/components/ui/button';
import { ROUTES } from '@/config/routes.config';
import { QUERY_KEYS } from '@/lib/query-keys';
import { useMocksReady } from '@/mocks/MockProvider';
import { ICON_STROKE_WIDTH, JIVNARA_SHADOWS } from '@/theme';
import type { AppLocale } from '@/types';
import { sarpanchService } from '../services/sarpanch.service';
import { SarpanchComplaintsBarChart, SarpanchProgressBar } from './SarpanchCharts';
import { SarpanchAlertStrip, SarpanchStatCard, SarpanchStatusBadge } from './SarpanchPrimitives';

export function SarpanchReportsView() {
  const locale = useLocale() as AppLocale;
  const mocksReady = useMocksReady();
  const [draftWard, setDraftWard] = useState('ALL');
  const [draftModule, setDraftModule] = useState('COMPLAINTS');
  const [draftPeriod, setDraftPeriod] = useState('DEC-2026');

  const [appliedFilters, setAppliedFilters] = useState({
    ward: 'ALL',
    module: 'COMPLAINTS',
    period: 'DEC-2026',
  });

  const query = useQuery({
    queryKey: QUERY_KEYS.userScoped.sarpanchReports(appliedFilters),
    queryFn: () => sarpanchService.getReports(appliedFilters),
    enabled: mocksReady,
  });

  const data = query.data;

  const handleApplyFilters = () => {
    setAppliedFilters({
      ward: draftWard,
      module: draftModule,
      period: draftPeriod,
    });
  };

  const handleResetFilters = () => {
    setDraftWard('ALL');
    setDraftModule('COMPLAINTS');
    setDraftPeriod('DEC-2026');
    setAppliedFilters({ ward: 'ALL', module: 'COMPLAINTS', period: 'DEC-2026' });
  };

  const handleCsvDownload = () => {
    if (!data) return;
    const rowsData = data.tableRows ?? [];
    const headers = ['Code', 'Title', 'PrimaryMetric', 'SecondaryMetric', 'Status'];
    const csvRows = rowsData.map((row) => [
      `"${row.code}"`,
      `"${row.label[locale].replace(/"/g, '""')}"`,
      `"${row.metricPrimary}"`,
      `"${row.metricSecondary}"`,
      `"${row.statusLabel[locale]}"`,
    ]);
    const csv = '\uFEFF' + [headers, ...csvRows].map((row) => row.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `gpdp-${appliedFilters.module.toLowerCase()}-${appliedFilters.ward.toLowerCase()}-${appliedFilters.period.toLowerCase()}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    notify.success({
      title:
        locale === 'hi' ? 'गैर-गोपनीय CSV रिपोर्ट डाउनलोड की गई' : 'Non-confidential CSV exported',
    });
  };

  return (
    <Stack gap={{ base: '5', md: '6' }}>
      <Flex justifyContent="space-between" alignItems="flex-end" gap="4" flexWrap="wrap">
        <Stack gap="1">
          <Text fontSize="0.8125rem" fontWeight="600" color="#0F3D6E">
            GPDP / {locale === 'hi' ? 'रिपोर्ट और निर्यात' : 'Reports & Export'}
          </Text>
          <Text
            as="h1"
            fontSize={{ base: '1.375rem', md: '1.6875rem' }}
            fontWeight="700"
            color="#111827"
          >
            {locale === 'hi' ? 'रिपोर्ट और सारांश निर्यात' : 'Reports & Summary Export'}
          </Text>
          <Text fontSize="0.9375rem" color="#111827">
            {locale === 'hi'
              ? 'मॉड्यूल, वार्ड और अवधि चुनकर सारांश तालिका देखें तथा CSV या प्रिंट प्रारूप में डाउनलोड करें।'
              : 'Filter by module, ward, and period to review analytics and export CSV / Print reports.'}
          </Text>
        </Stack>

        <HStack gap="2.5" flexWrap="wrap" className="no-print">
          <AppButton
            type="button"
            variant="primary"
            size="sm"
            disabled={!data}
            startIcon={<LuDownload size={15} strokeWidth={ICON_STROKE_WIDTH} />}
            onClick={handleCsvDownload}
          >
            {locale === 'hi' ? 'सीएसवी डाउनलोड' : 'Download CSV'}
          </AppButton>
          <AppButton
            type="button"
            variant="outline"
            size="sm"
            startIcon={<LuPrinter size={15} strokeWidth={ICON_STROKE_WIDTH} />}
            onClick={() => window.print()}
          >
            {locale === 'hi' ? 'प्रिंट या पीडीएफ' : 'Print / PDF'}
          </AppButton>
          <AppLinkButton href={ROUTES.SARPANCH.DASHBOARD} variant="ghost" size="sm">
            {locale === 'hi' ? 'डैशबोर्ड' : 'Dashboard'}
          </AppLinkButton>
        </HStack>
      </Flex>

      {/* Working Filters with Apply & Reset */}
      <Flex gap="3" flexWrap="wrap" alignItems="flex-end" className="no-print">
        <Box w={{ base: 'full', sm: '190px' }}>
          <SelectField
            label={locale === 'hi' ? 'मॉड्यूल' : 'Module'}
            value={draftModule}
            onChange={setDraftModule}
            options={[
              { value: 'COMPLAINTS', label: locale === 'hi' ? 'शिकायतें' : 'Complaints' },
              { value: 'WARDS', label: locale === 'hi' ? 'वार्ड प्रदर्शन' : 'Ward Performance' },
              { value: 'WORKS', label: locale === 'hi' ? 'विकास कार्य' : 'Development Works' },
              { value: 'BUDGET', label: locale === 'hi' ? 'बजट उपयोग' : 'Budget Utilization' },
              { value: 'EXPENDITURE', label: locale === 'hi' ? 'व्यय विवरण' : 'Expenditures' },
              { value: 'APPROVALS', label: locale === 'hi' ? 'अनुमोदन' : 'Approvals' },
              { value: 'GRAM_SABHA', label: locale === 'hi' ? 'ग्राम सभा' : 'Gram Sabha' },
              { value: 'NOTICES', label: locale === 'hi' ? 'सूचना समीक्षा' : 'Notice Review' },
            ]}
            size="sm"
          />
        </Box>
        <Box w={{ base: 'full', sm: '160px' }}>
          <SelectField
            label={locale === 'hi' ? 'वार्ड' : 'Ward'}
            value={draftWard}
            onChange={setDraftWard}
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
            label={locale === 'hi' ? 'अवधि' : 'Period'}
            value={draftPeriod}
            onChange={setDraftPeriod}
            options={[
              { value: 'DEC-2026', label: locale === 'hi' ? 'दिसंबर 2026' : 'December 2026' },
              { value: 'NOV-2026', label: locale === 'hi' ? 'नवंबर 2026' : 'November 2026' },
              { value: 'FY-2026-27', label: locale === 'hi' ? '2026-27 वार्षिक' : 'FY 2026-27' },
            ]}
            size="sm"
          />
        </Box>
        <HStack gap="2">
          <AppButton
            type="button"
            variant="primary"
            size="sm"
            startIcon={<LuFilter size={14} strokeWidth={ICON_STROKE_WIDTH} />}
            onClick={handleApplyFilters}
          >
            {locale === 'hi' ? 'फ़िल्टर लागू करें' : 'Apply Filters'}
          </AppButton>
          <AppButton
            type="button"
            variant="outline"
            size="sm"
            startIcon={<LuRotateCcw size={14} strokeWidth={ICON_STROKE_WIDTH} />}
            onClick={handleResetFilters}
          >
            {locale === 'hi' ? 'रीसेट' : 'Reset'}
          </AppButton>
        </HStack>
      </Flex>

      {!mocksReady || query.isLoading ? <CardSkeleton count={4} /> : null}
      {query.isError ? (
        <ErrorState
          title={locale === 'hi' ? 'रिपोर्ट लोड नहीं हो सकी' : 'Could not load report'}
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
              label={locale === 'hi' ? 'पूर्व में खुली' : 'Previously Open'}
              value={data.summary.previouslyOpen}
              icon={<LuHistory size={22} strokeWidth={ICON_STROKE_WIDTH} />}
              tone="blue"
            />
            <SarpanchStatCard
              label={locale === 'hi' ? 'नई प्रविष्टियाँ' : 'New Entries'}
              value={data.summary.newComplaints}
              icon={<LuFilePlus2 size={22} strokeWidth={ICON_STROKE_WIDTH} />}
              tone="purple"
            />
            <SarpanchStatCard
              label={locale === 'hi' ? 'पूर्ण / समाधान' : 'Resolved'}
              value={data.summary.resolved}
              icon={<LuCircleCheck size={22} strokeWidth={ICON_STROKE_WIDTH} />}
              tone="green"
            />
            <SarpanchStatCard
              label={locale === 'hi' ? 'वर्तमान सक्रिय' : 'Currently Open'}
              value={data.summary.currentlyOpen}
              icon={<LuCircleAlert size={22} strokeWidth={ICON_STROKE_WIDTH} />}
              tone="amber"
            />
          </Grid>

          <Grid templateColumns={{ base: '1fr', lg: '3fr 2fr' }} gap="5">
            <BaseCard bg="#FFFFFF" borderColor="#E7EDF3" borderRadius="18px">
              <Stack gap="3">
                <Text fontSize="1.0625rem" fontWeight="700" color="#111827">
                  {locale === 'hi' ? 'मासिक शिकायत प्रवृत्ति' : 'Monthly Trend'}
                </Text>
                <SarpanchComplaintsBarChart points={data.monthlyComplaints} locale={locale} />
              </Stack>
            </BaseCard>

            <BaseCard bg="#FFFFFF" borderColor="#E7EDF3" borderRadius="18px">
              <Stack gap="3.5">
                <Text fontSize="1.0625rem" fontWeight="700" color="#111827">
                  {locale === 'hi' ? 'वार्ड-वार खुली शिकायतें' : 'Ward-wise Open Issues'}
                </Text>
                <Stack gap="3">
                  {data.wardBreakdown.slice(0, 5).map((wb) => (
                    <SarpanchProgressBar
                      key={wb.wardNumber}
                      label={
                        locale === 'hi'
                          ? `वार्ड ${wb.wardNumber} (${wb.openComplaints} खुली • ${wb.overdueComplaints} विलंबित)`
                          : `Ward ${wb.wardNumber} (${wb.openComplaints} open • ${wb.overdueComplaints} overdue)`
                      }
                      percent={Math.min(100, wb.openComplaints * 18)}
                      delayed={wb.overdueComplaints > 0}
                    />
                  ))}
                </Stack>
              </Stack>
            </BaseCard>
          </Grid>

          {/* Module Report Table */}
          {data.tableRows && data.tableRows.length > 0 ? (
            <Box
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
                    <Table.ColumnHeader color="#111827" fontWeight="700">{locale === 'hi' ? 'विवरण' : 'Item'}</Table.ColumnHeader>
                    <Table.ColumnHeader color="#111827" fontWeight="700">
                      {locale === 'hi' ? 'मुख्य मान' : 'Primary'}
                    </Table.ColumnHeader>
                    <Table.ColumnHeader color="#111827" fontWeight="700">
                      {locale === 'hi' ? 'विवरण / मेट्रिक' : 'Detail'}
                    </Table.ColumnHeader>
                    <Table.ColumnHeader textAlign="end" pe="5" color="#111827" fontWeight="700">
                      {locale === 'hi' ? 'स्थिति' : 'Status'}
                    </Table.ColumnHeader>
                  </Table.Row>
                </Table.Header>
                <Table.Body>
                  {data.tableRows.map((row) => (
                    <Table.Row key={row.id} _hover={{ bg: '#EBF2F9' }} borderColor="#E7EDF3">
                      <Table.Cell ps="5" fontWeight="700" color="#0F3D6E">
                        {row.code}
                      </Table.Cell>
                      <Table.Cell fontWeight="600" color="#111827">
                        {row.label[locale]}
                      </Table.Cell>
                      <Table.Cell color="#111827">{row.metricPrimary}</Table.Cell>
                      <Table.Cell color="#64748B">{row.metricSecondary}</Table.Cell>
                      <Table.Cell textAlign="end" pe="5">
                        <SarpanchStatusBadge tone={row.tone} label={row.statusLabel[locale]} />
                      </Table.Cell>
                    </Table.Row>
                  ))}
                </Table.Body>
              </Table.Root>
            </Box>
          ) : null}

          <SarpanchAlertStrip tone="info">
            {locale === 'hi'
              ? 'गोपनीय नागरिक विवरण और पहचान संख्या CSV निर्यात से स्वतः हटाई जाती है।'
              : 'Confidential citizen identities and personal phone numbers are excluded from CSV exports.'}
          </SarpanchAlertStrip>
        </>
      ) : null}
    </Stack>
  );
}
