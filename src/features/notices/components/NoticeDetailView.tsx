'use client';

import { Badge, Box, HStack, SimpleGrid, Stack, Text } from '@chakra-ui/react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Bookmark, Share2 } from 'lucide-react';
import dynamic from 'next/dynamic';
import { useLocale, useTranslations } from 'next-intl';
import { ReadAloudButton } from '@/components/accessibility';
import { BaseCard } from '@/components/cards/base-card';
import { PageHeader } from '@/components/common/page-header';
import { ResponsiveContainer } from '@/components/common/responsive-container';
import { ErrorState } from '@/components/feedback/error-state';
import { PageLoader } from '@/components/feedback/page-loader';
import { CardSkeleton } from '@/components/feedback/skeletons';
import { notify } from '@/components/feedback/toast';
import { AppButton, AppLinkButton } from '@/components/ui/button';
import { NOTICE_CATEGORY_LABELS } from '@/constants/citizen.constants';
import { ROUTES } from '@/config/routes.config';
import { shareOrCopyLink } from '@/features/citizen-shared';
import { QUERY_KEYS } from '@/lib/query-keys';
import { useMocksReady } from '@/mocks/MockProvider';
import { useAuthStore } from '@/store';
import { ICON_SIZES, ICON_STROKE_WIDTH } from '@/theme';
import type { AppLocale } from '@/types';
import { formatDate } from '@/utils/format-date';
import { noticeService } from '../services/notice.service';

const LazyDocumentViewer = dynamic(
  () => import('@/features/citizen-shared/DocumentViewer').then((mod) => mod.DocumentViewer),
  {
    ssr: false,
    loading: () => <CardSkeleton count={1} />,
  },
);

export function NoticeDetailView({ noticeId }: { noticeId: string }) {
  const queryClient = useQueryClient();
  const locale = useLocale() as AppLocale;
  const tCommon = useTranslations('common');
  const tNav = useTranslations('navigation');
  const tNotices = useTranslations('notices');
  const tErrors = useTranslations('errors');

  const user = useAuthStore((state) => state.user);
  const mocksReady = useMocksReady();

  const detailQuery = useQuery({
    queryKey: QUERY_KEYS.public.noticeDetail(noticeId),
    queryFn: () => noticeService.getDetail(noticeId, user?.id),
    enabled: mocksReady && Boolean(noticeId),
  });

  const relatedQuery = useQuery({
    queryKey: QUERY_KEYS.public.notices({ page: 1, limit: 4 }),
    queryFn: () => noticeService.list({ page: 1, limit: 4 }, user?.id),
    enabled: mocksReady,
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

  const notice = detailQuery.data.data;
  const relatedNotices = (relatedQuery.data?.data.items ?? []).filter(
    (item) => item.id !== notice.id,
  );

  const handleToggleSave = async () => {
    try {
      const res = await noticeService.toggleSave(notice.id, user?.id);
      await queryClient.invalidateQueries({ queryKey: QUERY_KEYS.public.all });
      notify.success({
        title: res.data.isSavedByCitizen ? tNotices('savedNotice') : tNotices('saveNotice'),
      });
    } catch {
      notify.error({ title: tErrors('genericTitle') });
    }
  };

  return (
    <ResponsiveContainer>
      <Stack gap="5">
        <PageHeader
          title={notice.title[locale]}
          breadcrumb={[
            { label: tNav('home'), href: ROUTES.CITIZEN.ROOT },
            { label: tNotices('title'), href: ROUTES.CITIZEN.NOTICES },
            { label: notice.title[locale] },
          ]}
          backButton={{ label: tCommon('back'), fallbackHref: ROUTES.CITIZEN.NOTICES }}
        />

        <BaseCard>
          <Stack gap="4" id="notice-readable-content">
            <HStack justifyContent="space-between" flexWrap="wrap" gap="2">
              <HStack gap="2" flexWrap="wrap">
                <Badge bg="action.primary.subtle" color="action.primary" variant="subtle">
                  {NOTICE_CATEGORY_LABELS[notice.category][locale]}
                </Badge>
                <Text textStyle="caption" color="fg.muted">
                  {formatDate(notice.publishedAt, { locale })}
                </Text>
                <Text textStyle="caption" color="fg.muted">
                  • {tNotices('issuingAuthority')}: {notice.issuedBy[locale]}
                </Text>
              </HStack>

              <HStack gap="2" flexWrap="wrap">
                <ReadAloudButton targetId="notice-readable-content" locale={locale} size="sm" />
                <AppButton
                  size="sm"
                  variant={notice.isSavedByCitizen ? 'secondary' : 'outline'}
                  startIcon={<Bookmark size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} />}
                  onClick={handleToggleSave}
                >
                  {notice.isSavedByCitizen ? tNotices('savedNotice') : tNotices('saveNotice')}
                </AppButton>
                <AppButton
                  size="sm"
                  variant="outline"
                  startIcon={<Share2 size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} />}
                  onClick={() =>
                    void shareOrCopyLink({
                      title: notice.title[locale],
                      copiedMessage: tCommon('linkCopied'),
                    })
                  }
                >
                  {tCommon('share')}
                </AppButton>
              </HStack>
            </HStack>

            <Text textStyle="bodyLarge" fontWeight="medium">
              {notice.summary[locale]}
            </Text>
            <Text textStyle="bodyMedium" whiteSpace="pre-line">
              {notice.body[locale]}
            </Text>
          </Stack>
        </BaseCard>

        {notice.attachmentType !== 'NONE' && notice.attachmentUrl ? (
          <Stack gap="2">
            <Text as="h2" textStyle="heading4">
              {tNotices('attachmentViewer')}
            </Text>
            <LazyDocumentViewer
              url={notice.attachmentUrl}
              title={notice.title[locale]}
              type={notice.attachmentType}
              fileName={notice.attachmentName}
            />
          </Stack>
        ) : null}

        {relatedNotices.length > 0 ? (
          <Stack gap="3">
            <Text as="h2" textStyle="heading4">
              {tNotices('relatedNotices')}
            </Text>
            <SimpleGrid columns={{ base: 1, md: 3 }} gap="4">
              {relatedNotices.slice(0, 3).map((rel) => (
                <BaseCard key={rel.id}>
                  <Stack gap="2">
                    <Text textStyle="label" fontWeight="semibold">
                      {rel.title[locale]}
                    </Text>
                    <Text textStyle="caption" color="fg.muted">
                      {formatDate(rel.publishedAt, { locale })}
                    </Text>
                    <Box alignSelf="flex-start">
                      <AppLinkButton
                        href={ROUTES.CITIZEN.NOTICE_DETAIL(rel.id)}
                        size="sm"
                        variant="outline"
                      >
                        {tCommon('readMore')}
                      </AppLinkButton>
                    </Box>
                  </Stack>
                </BaseCard>
              ))}
            </SimpleGrid>
          </Stack>
        ) : null}
      </Stack>
    </ResponsiveContainer>
  );
}
