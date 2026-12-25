import { Badge, Box, HStack, SimpleGrid, Stack, Text } from '@chakra-ui/react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { LuBookmark, LuShare2 } from 'react-icons/lu';
import { LazyDocumentViewer } from '@/features/citizen-shared';
import { useLocale, useTranslations } from '@/i18n/I18nContext';
import { ReadAloudButton } from '@/components/accessibility';
import { BaseCard } from '@/components/cards/base-card';
import { PageHero } from '@/components/common/PageHero';
import { NoticeBoardIllustration } from '@/components/common/ModuleIllustrations';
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
import {
  CITIZEN_PASTEL_BADGES,
  type CitizenPastelTone,
  ICON_SIZES,
  ICON_STROKE_WIDTH,
} from '@/theme';
import type { AppLocale, NoticeCategory } from '@/types';
import { formatDate } from '@/utils/format-date';
import { noticeService } from '../services/notice.service';

const NOTICE_TONE: Record<NoticeCategory, CitizenPastelTone> = {
  ANNOUNCEMENT: 'red',
  GRAM_SABHA: 'orange',
  AGRICULTURE: 'orange',
  WATER_SUPPLY: 'blue',
  EDUCATION: 'purple',
  SCHEME: 'green',
  GENERAL: 'neutral',
};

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
  const pillStyle = CITIZEN_PASTEL_BADGES[NOTICE_TONE[notice.category]];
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
        <PageHero
          compact
          title={notice.title[locale]}
          subtitle={
            locale === 'hi'
              ? 'पंचायत की प्रकाशित सूचना और दस्तावेज़।'
              : 'Published official Panchayat circular and attached document.'
          }
          iconKey="notices"
          gradient="linear-gradient(120deg, #FFF7DE, #FFE9CE, #FFF5E8)"
          illustration={<NoticeBoardIllustration />}
          breadcrumb={[
            { label: tNav('home'), href: ROUTES.CITIZEN.ROOT },
            { label: tNotices('title'), href: ROUTES.CITIZEN.NOTICES },
            { label: notice.title[locale] },
          ]}
          backButton={{ label: tCommon('back'), fallbackHref: ROUTES.CITIZEN.NOTICES }}
          actions={<ReadAloudButton targetId="notice-readable-content" locale={locale} size="sm" />}
        />

        <BaseCard>
          <Stack gap="4" id="notice-readable-content">
            <HStack gap="2" flexWrap="wrap" alignItems="center">
              <Badge
                bg={pillStyle.bg}
                color={pillStyle.color}
                size="sm"
                borderRadius="full"
                px="2.5"
              >
                {NOTICE_CATEGORY_LABELS[notice.category][locale]}
              </Badge>
              <Badge
                bg="citizen.pastelGreenBg"
                color="citizen.pastelGreenFg"
                size="sm"
                borderRadius="full"
                px="2.5"
              >
                {locale === 'hi' ? 'प्रकाशित' : 'Published'}
              </Badge>
              <Text textStyle="caption" color="fg.muted">
                {formatDate(notice.publishedAt, { locale })}
              </Text>
              <Text textStyle="caption" color="fg.muted">
                • {tNotices('issuingAuthority')}: {notice.issuedBy[locale]}
              </Text>
            </HStack>

            <Box
              bg="citizen.infoBg"
              color="citizen.infoFg"
              borderWidth="1px"
              borderColor="citizen.infoBorder"
              borderRadius="md"
              p="3.5"
            >
              <Text fontSize="sm" fontWeight="medium">
                {notice.summary[locale]}
              </Text>
            </Box>

            <Stack gap="1.5">
              <Text as="h2" textStyle="heading4">
                {locale === 'hi' ? 'सूचना का विवरण' : 'Notice Details'}
              </Text>
              {(notice.wardNumber || notice.villageName || notice.expiresAt) ? (
                <HStack gap="2" flexWrap="wrap">
                  {notice.villageName ? (
                    <Badge bg="#E4F3FF" color="#075A95" size="sm" borderRadius="full" px="2.5">
                      {notice.villageName}
                    </Badge>
                  ) : null}
                  {notice.wardNumber ? (
                    <Badge bg="#FFF1DE" color="#924400" size="sm" borderRadius="full" px="2.5">
                      {tCommon('ward')} {notice.wardNumber}
                    </Badge>
                  ) : null}
                  {notice.expiresAt ? (
                    <Badge bg="#FFE8EE" color="#AE1633" size="sm" borderRadius="full" px="2.5">
                      {locale === 'hi' ? 'मान्य तिथि' : 'Valid Until'}: {formatDate(notice.expiresAt, { locale })}
                    </Badge>
                  ) : null}
                </HStack>
              ) : null}
              <Text textStyle="bodyMedium" whiteSpace="pre-line" lineHeight="1.7">
                {notice.body[locale]}
              </Text>
            </Stack>

            {notice.attachmentType !== 'NONE' && notice.attachmentUrl ? (
              <Stack gap="2.5" pt="2">
                <Text as="h2" textStyle="heading4">
                  {tNotices('attachmentViewer')}
                </Text>
                <Box
                  bg="citizen.surfaceGreen"
                  borderWidth="1px"
                  borderColor="citizen.borderGreen"
                  borderRadius="lg"
                  p={{ base: 2.5, md: 4 }}
                >
                  <LazyDocumentViewer
                    url={notice.attachmentUrl}
                    title={notice.title[locale]}
                    type={notice.attachmentType}
                    fileName={notice.attachmentName}
                  />
                </Box>
              </Stack>
            ) : null}

            <HStack
              gap="2.5"
              flexWrap="wrap"
              pt="2"
              borderTopWidth="1px"
              borderColor="border.default"
            >
              <AppButton
                size="sm"
                variant={notice.isSavedByCitizen ? 'secondary' : 'outline'}
                startIcon={<LuBookmark size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} />}
                onClick={handleToggleSave}
              >
                {notice.isSavedByCitizen ? tNotices('savedNotice') : tNotices('saveNotice')}
              </AppButton>
              <AppButton
                size="sm"
                variant="outline"
                startIcon={<LuShare2 size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} />}
                onClick={() =>
                  void shareOrCopyLink({
                    title: notice.title[locale],
                    copiedMessage: tCommon('linkCopied'),
                  })
                }
              >
                {tCommon('share')}
              </AppButton>
              <AppLinkButton href={ROUTES.CITIZEN.NOTICES} size="sm" variant="primary">
                {tNotices('title')}
              </AppLinkButton>
            </HStack>
          </Stack>
        </BaseCard>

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
