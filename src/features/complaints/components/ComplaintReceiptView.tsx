'use client';

import { Box, HStack, Stack, Text } from '@chakra-ui/react';
import { useQuery } from '@tanstack/react-query';
import { Printer } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { BaseCard } from '@/components/cards/base-card';
import { PageHeader } from '@/components/common/page-header';
import { ResponsiveContainer } from '@/components/common/responsive-container';
import { KeyValueList } from '@/components/data-display/key-value-list';
import { StatusBadge } from '@/components/data-display/status-badge';
import { AppAlert } from '@/components/feedback/alert';
import { ErrorState } from '@/components/feedback/error-state';
import { PageLoader } from '@/components/feedback/page-loader';
import { AppButton, AppLinkButton } from '@/components/ui/button';
import { COMPLAINT_CATEGORY_LABELS, COMPLAINT_STATUS_LABELS } from '@/constants/citizen.constants';
import { ROUTES } from '@/config/routes.config';
import { QUERY_KEYS } from '@/lib/query-keys';
import { useMocksReady } from '@/mocks/MockProvider';
import { useAuthStore } from '@/store';
import { ICON_SIZES, ICON_STROKE_WIDTH } from '@/theme';
import type { AppLocale } from '@/types';
import { formatDate, formatTime } from '@/utils/format-date';
import { complaintService } from '../services/complaint.service';

export function ComplaintReceiptView({ complaintId }: { complaintId: string }) {
  const locale = useLocale() as AppLocale;
  const tCommon = useTranslations('common');
  const tNav = useTranslations('navigation');
  const tCmp = useTranslations('complaints');
  const tErrors = useTranslations('errors');

  const user = useAuthStore((state) => state.user);
  const mocksReady = useMocksReady();

  const detailQuery = useQuery({
    queryKey: QUERY_KEYS.userScoped.complaintDetail(user?.id ?? 'anon', complaintId),
    queryFn: () => complaintService.getDetail(complaintId, user?.id),
    enabled: mocksReady && Boolean(complaintId),
  });

  if (detailQuery.isLoading || !mocksReady) {
    return <PageLoader minHeight="50vh" label={tCommon('loading')} />;
  }

  if (detailQuery.isError || !detailQuery.data?.data) {
    return (
      <ResponsiveContainer>
        <ErrorState
          title={tErrors('genericTitle')}
          description={tErrors('api.notFound')}
          retryLabel={tCommon('retry')}
          onRetry={() => void detailQuery.refetch()}
        />
      </ResponsiveContainer>
    );
  }

  const complaint = detailQuery.data.data;
  const statusInfo = COMPLAINT_STATUS_LABELS[complaint.status];

  return (
    <ResponsiveContainer>
      <Stack gap="5" maxW="760px" mx="auto">
        <Box className="no-print">
          <PageHeader
            title={tCmp('receiptTitle')}
            breadcrumb={[
              { label: tNav('home'), href: ROUTES.CITIZEN.ROOT },
              { label: tNav('complaints'), href: ROUTES.CITIZEN.COMPLAINTS },
              { label: complaint.ticketNumber },
            ]}
          />
        </Box>

        <AppAlert
          status="success"
          title={tCmp('receiptSuccessBanner')}
          description={tCmp('receiptDemoNotice')}
        />

        <BaseCard>
          <Stack gap="4">
            <HStack justifyContent="space-between" flexWrap="wrap" gap="2">
              <Stack gap="0.5">
                <Text textStyle="caption" color="fg.muted">
                  {tCmp('trackingId')}
                </Text>
                <Text textStyle="heading3" color="action.primary">
                  {complaint.ticketNumber}
                </Text>
              </Stack>
              <StatusBadge variant={statusInfo.semantic} label={statusInfo.label[locale]} showDot />
            </HStack>

            <KeyValueList
              items={[
                { label: tCmp('trackingId'), value: complaint.ticketNumber },
                {
                  label: tCommon('date'),
                  value: `${formatDate(complaint.createdAt, { locale })} ${formatTime(complaint.createdAt, { locale })}`,
                },
                {
                  label: tCommon('category'),
                  value: COMPLAINT_CATEGORY_LABELS[complaint.category][locale],
                },
                { label: tCommon('ward'), value: `${tCommon('ward')} ${complaint.wardNumber}` },
                {
                  label: tCmp('assignedDepartment'),
                  value: complaint.assignedDepartment?.[locale] ?? '-',
                },
                { label: tCommon('status'), value: statusInfo.label[locale] },
              ]}
            />
          </Stack>
        </BaseCard>

        <HStack gap="3" flexWrap="wrap" className="no-print">
          <AppLinkButton href={ROUTES.CITIZEN.COMPLAINT_DETAIL(complaint.id)} variant="primary">
            {tCmp('trackComplaint')}
          </AppLinkButton>

          <AppButton
            variant="outline"
            startIcon={<Printer size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} />}
            onClick={() => window.print()}
          >
            {tCmp('printSavePdf')}
          </AppButton>

          <AppLinkButton href={ROUTES.CITIZEN.ROOT} variant="ghost">
            {tCommon('goHome')}
          </AppLinkButton>
        </HStack>
      </Stack>
    </ResponsiveContainer>
  );
}
