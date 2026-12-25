import { Box, Flex, HStack, SimpleGrid, Stack, Text } from '@chakra-ui/react';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { LuCheck, LuCircleCheck, LuCopy, LuPrinter } from 'react-icons/lu';
import { useLocale, useTranslations } from '@/i18n/I18nContext';
import { BaseCard } from '@/components/cards/base-card';
import { PageHero } from '@/components/common/PageHero';
import { ResponsiveContainer } from '@/components/common/responsive-container';
import { KeyValueList } from '@/components/data-display/key-value-list';
import { StatusBadge } from '@/components/data-display/status-badge';
import { ErrorState } from '@/components/feedback/error-state';
import { PageLoader } from '@/components/feedback/page-loader';
import { notify } from '@/components/feedback/toast';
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
  const [copiedId, setCopiedId] = useState(false);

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

  const handleCopyTicketId = async () => {
    try {
      await navigator.clipboard.writeText(complaint.ticketNumber);
      setCopiedId(true);
      notify.success({ title: tCommon('linkCopied'), description: complaint.ticketNumber });
      setTimeout(() => setCopiedId(false), 2000);
    } catch {
      notify.info({ title: complaint.ticketNumber });
    }
  };

  return (
    <ResponsiveContainer>
      <Stack gap="5">
        <Box className="no-print">
          <PageHero
            compact
            title={tCmp('receiptTitle')}
            subtitle={complaint.ticketNumber}
            iconKey="complaints"
            iconBg="#E4F6EB"
            iconColor="#19663D"
            gradient="linear-gradient(140deg, #E4F6EB, #DCFCE7, #FFFFFF)"
            breadcrumb={[
              { label: tNav('home'), href: ROUTES.CITIZEN.ROOT },
              { label: tCmp('newComplaint'), href: ROUTES.CITIZEN.COMPLAINT_NEW },
              { label: complaint.ticketNumber },
            ]}
          />
        </Box>

        <BaseCard>
          <Stack gap="5">
            {/* Soft Green Confirmation Banner (PDF Pages 03 & 16) */}
            <Flex
              bg="citizen.surfaceGreen"
              borderWidth="1px"
              borderColor="citizen.borderGreen"
              borderRadius="18px"
              py="6"
              px="4"
              direction="column"
              alignItems="center"
              justifyContent="center"
              gap="2"
              textAlign="center"
              className="gpdp-hero-fade-up"
            >
              <Flex
                w="64px"
                h="64px"
                borderRadius="full"
                bg="#DCFCE7"
                color="#19663D"
                align="center"
                justify="center"
                borderWidth="2px"
                borderColor="#86EFAC"
              >
                <LuCircleCheck
                  size={36}
                  strokeWidth={ICON_STROKE_WIDTH}
                  aria-hidden="true"
                />
              </Flex>
            </Flex>

            <Stack gap="1.5">
              <Flex alignItems="center" justifyContent="space-between" gap="2" flexWrap="wrap">
                <Text as="h2" textStyle="heading2" color="fg.default">
                  {tCmp('receiptSuccessBanner')}
                </Text>
                <StatusBadge
                  variant={statusInfo.semantic}
                  label={statusInfo.label[locale]}
                  showDot
                />
              </Flex>
              <Text textStyle="bodySmall" color="fg.muted">
                {tCmp('receiptDemoNotice')}
              </Text>
            </Stack>

            {/* 3 Highlight Tiles: Reference ID | Department | Ward */}
            <SimpleGrid columns={{ base: 1, sm: 3 }} gap="3">
              <Box layerStyle="citizenGreenTile" textAlign="center">
                <Text
                  fontSize={{ base: '1.125rem', md: '1.375rem' }}
                  fontWeight="bold"
                  color="fg.default"
                  wordBreak="break-word"
                >
                  {complaint.ticketNumber}
                </Text>
                <Text textStyle="caption" color="fg.muted" mt="1">
                  {tCmp('trackingId')}
                </Text>
              </Box>

              <Box layerStyle="citizenGreenTile" textAlign="center">
                <Text
                  fontSize={{ base: '1rem', md: '1.125rem' }}
                  fontWeight="bold"
                  color="fg.default"
                >
                  {complaint.assignedDepartment?.[locale] ?? '-'}
                </Text>
                <Text textStyle="caption" color="fg.muted" mt="1">
                  {tCmp('assignedDepartment')}
                </Text>
              </Box>

              <Box layerStyle="citizenGreenTile" textAlign="center">
                <Text
                  fontSize={{ base: '1.125rem', md: '1.375rem' }}
                  fontWeight="bold"
                  color="fg.default"
                >
                  {tCommon('ward')} {complaint.wardNumber}
                </Text>
                <Text textStyle="caption" color="fg.muted" mt="1">
                  {tCommon('category')}: {COMPLAINT_CATEGORY_LABELS[complaint.category][locale]}
                </Text>
              </Box>
            </SimpleGrid>

            <KeyValueList
              items={[
                {
                  label: tCommon('category'),
                  value: COMPLAINT_CATEGORY_LABELS[complaint.category][locale],
                },
                {
                  label: tCommon('date'),
                  value: `${formatDate(complaint.createdAt, { locale })} ${formatTime(complaint.createdAt, { locale })}`,
                },
                { label: tCommon('status'), value: statusInfo.label[locale] },
              ]}
            />

            <HStack gap="3" flexWrap="wrap" className="no-print" pt="1">
              <AppButton
                variant="secondary"
                startIcon={
                  copiedId ? (
                    <LuCheck size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} />
                  ) : (
                    <LuCopy size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} />
                  )
                }
                onClick={() => void handleCopyTicketId()}
              >
                {locale === 'hi' ? 'ट्रैकिंग ID कॉपी करें' : 'Copy Tracking ID'}
              </AppButton>

              <AppLinkButton href={ROUTES.CITIZEN.COMPLAINT_DETAIL(complaint.id)} variant="primary">
                {tCmp('trackComplaint')}
              </AppLinkButton>

              <AppButton
                variant="outline"
                startIcon={<LuPrinter size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} />}
                onClick={() => window.print()}
              >
                {tCmp('printSavePdf')}
              </AppButton>

              <AppLinkButton href={ROUTES.CITIZEN.ROOT} variant="outline">
                {tCommon('goHome')}
              </AppLinkButton>
            </HStack>
          </Stack>
        </BaseCard>
      </Stack>
    </ResponsiveContainer>
  );
}
