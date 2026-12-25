import { zodResolver } from '@hookform/resolvers/zod';
import { Badge, Box, HStack, SimpleGrid, Stack, Text } from '@chakra-ui/react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { LuCircleCheck, LuMessageSquarePlus, LuRefreshCw, LuStar } from 'react-icons/lu';
import { useLocale, useTranslations } from '@/i18n/I18nContext';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { BaseCard } from '@/components/cards/base-card';
import { PageHero } from '@/components/common/PageHero';
import { TrackingTimelineIllustration } from '@/components/common/ModuleIllustrations';
import { ResponsiveContainer } from '@/components/common/responsive-container';
import { KeyValueList } from '@/components/data-display/key-value-list';
import { StatusBadge } from '@/components/data-display/status-badge';
import { Timeline } from '@/components/data-display/timeline';
import { AppAlert } from '@/components/feedback/alert';
import { ErrorState } from '@/components/feedback/error-state';
import { PageLoader } from '@/components/feedback/page-loader';
import { notify } from '@/components/feedback/toast';
import { TextareaField } from '@/components/forms/textarea-field';
import { AppButton, AppLinkButton } from '@/components/ui/button';
import {
  COMPLAINT_CATEGORY_LABELS,
  COMPLAINT_STATUS_LABELS,
  getComplaintStatusMeta,
} from '@/constants/citizen.constants';
import { ROUTES } from '@/config/routes.config';
import { QUERY_KEYS } from '@/lib/query-keys';
import { useMocksReady } from '@/mocks/MockProvider';
import { AppApiError } from '@/services/api/errors';
import { useAuthStore } from '@/store';
import { ICON_SIZES, ICON_STROKE_WIDTH } from '@/theme';
import type { AppLocale } from '@/types';
import { formatDate, formatTime } from '@/utils/format-date';
import { complaintReopenSchema, complaintReplySchema } from '../schemas/complaint.schema';
import { complaintService } from '../services/complaint.service';

type ReplyValues = z.infer<typeof complaintReplySchema>;
type ReopenValues = z.infer<typeof complaintReopenSchema>;

export function ComplaintDetailView({ complaintId }: { complaintId: string }) {
  const queryClient = useQueryClient();
  const locale = useLocale() as AppLocale;
  const t = useTranslations();
  const tCommon = useTranslations('common');
  const tNav = useTranslations('navigation');
  const tCmp = useTranslations('complaints');
  const tErrors = useTranslations('errors');

  const user = useAuthStore((state) => state.user);
  const mocksReady = useMocksReady();
  const [actionBusy, setActionBusy] = useState(false);
  const [showReopenForm, setShowReopenForm] = useState(false);
  const [rating, setRating] = useState(5);
  const [feedbackComment, setFeedbackComment] = useState('');
  const [feedbackBusy, setFeedbackBusy] = useState(false);

  const detailQuery = useQuery({
    queryKey: QUERY_KEYS.userScoped.complaintDetail(user?.id ?? 'anon', complaintId),
    queryFn: () => complaintService.getDetail(complaintId, user?.id),
    enabled: mocksReady && Boolean(complaintId) && Boolean(user?.id),
  });

  const replyForm = useForm<ReplyValues>({
    resolver: zodResolver(complaintReplySchema),
    defaultValues: { message: '' },
  });

  const reopenForm = useForm<ReopenValues>({
    resolver: zodResolver(complaintReopenSchema),
    defaultValues: { reason: '' },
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
  const statusInfo = getComplaintStatusMeta(complaint.status);

  const refreshComplaintCaches = async () => {
    await queryClient.invalidateQueries({ queryKey: QUERY_KEYS.userScoped.all });
  };

  const handleSendReply = async (values: ReplyValues) => {
    try {
      await complaintService.addReply(complaint.id, values.message, user?.id);
      replyForm.reset();
      await refreshComplaintCaches();
      notify.success({ title: tCmp('sendReply') });
    } catch (error) {
      notify.error({
        title: tErrors('genericTitle'),
        description: error instanceof AppApiError ? t(error.messageKey) : undefined,
      });
    }
  };

  const handleConfirmResolution = async () => {
    setActionBusy(true);
    try {
      await complaintService.close(complaint.id, user?.id);
      await refreshComplaintCaches();
      notify.success({ title: tCmp('confirmResolution') });
    } catch (error) {
      notify.error({
        title: tErrors('genericTitle'),
        description: error instanceof AppApiError ? t(error.messageKey) : undefined,
      });
    } finally {
      setActionBusy(false);
    }
  };

  const handleReopenSubmit = async (values: ReopenValues) => {
    try {
      await complaintService.reopen(complaint.id, values.reason, user?.id);
      reopenForm.reset();
      setShowReopenForm(false);
      await refreshComplaintCaches();
      notify.success({ title: tCmp('requestReopen') });
    } catch (error) {
      notify.error({
        title: tErrors('genericTitle'),
        description: error instanceof AppApiError ? t(error.messageKey) : undefined,
      });
    }
  };

  const timelineItems = complaint.statusTimeline.map((entry, idx) => {
    const isLast = idx === complaint.statusTimeline.length - 1;
    const label = getComplaintStatusMeta(entry.status).label[locale];
    return {
      id: `${entry.status}-${idx}`,
      title: label,
      description: entry.note?.[locale],
      date: formatDate(entry.timestamp, { locale }),
      time: formatTime(entry.timestamp, { locale }),
      status: isLast ? ('current' as const) : ('completed' as const),
    };
  });

  return (
    <ResponsiveContainer>
      <Stack gap="5">
        <PageHero
          compact
          title={complaint.title}
          subtitle={`${tCmp('trackingId')}: ${complaint.ticketNumber}`}
          iconKey="trackComplaints"
          gradient="linear-gradient(120deg, #DBEAFE, #EDE9FE, #F5F3FF)"
          illustration={<TrackingTimelineIllustration />}
          breadcrumb={[
            { label: tNav('home'), href: ROUTES.CITIZEN.ROOT },
            { label: tCmp('title'), href: ROUTES.CITIZEN.COMPLAINTS },
            { label: complaint.ticketNumber },
          ]}
          backButton={{ label: tCommon('back'), fallbackHref: ROUTES.CITIZEN.COMPLAINTS }}
          actions={
            <HStack gap="2" flexWrap="wrap">
              <StatusBadge variant={statusInfo.semantic} label={statusInfo.label[locale]} showDot />
              <AppLinkButton
                href={ROUTES.CITIZEN.COMPLAINT_RECEIPT(complaint.id)}
                size="sm"
                variant="outline"
              >
                {tCmp('receiptTitle')}
              </AppLinkButton>
            </HStack>
          }
        />

        <SimpleGrid columns={{ base: 1, lg: 3 }} gap="5">
          <Stack gap="5" gridColumn={{ lg: 'span 2' }}>
            <BaseCard>
              <Stack gap="3">
                <HStack gap="2" flexWrap="wrap">
                  <Badge bg="action.primary.subtle" color="action.primary">
                    {complaint.ticketNumber}
                  </Badge>
                  <Badge variant="subtle">
                    {COMPLAINT_CATEGORY_LABELS[complaint.category][locale]}
                  </Badge>
                </HStack>
                <Text textStyle="bodyMedium">{complaint.description}</Text>

                <KeyValueList
                  items={[
                    { label: tCommon('ward'), value: `${tCommon('ward')} ${complaint.wardNumber}` },
                    { label: tCmp('localityLabel'), value: complaint.locality ?? '-' },
                    { label: tCmp('landmarkLabel'), value: complaint.landmark ?? '-' },
                    {
                      label: tCmp('assignedDepartment'),
                      value: complaint.assignedDepartment?.[locale] ?? '-',
                    },
                    ...(complaint.gpsCoordinates
                      ? [
                          {
                            label: 'GPS',
                            value: `${complaint.gpsCoordinates.lat}, ${complaint.gpsCoordinates.lng}`,
                          },
                        ]
                      : []),
                  ]}
                />

                {complaint.images && complaint.images.length > 0 ? (
                  <SimpleGrid columns={{ base: 2, md: 3 }} gap="3" pt="2">
                    {complaint.images.map((url, idx) => (
                      <Box
                        key={`${url}-${idx}`}
                        borderWidth="1px"
                        borderColor="border.default"
                        borderRadius="md"
                        overflow="hidden"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={url}
                          alt={`Attachment ${idx + 1}`}
                          style={{ width: '100%', height: '120px', objectFit: 'cover' }}
                        />
                      </Box>
                    ))}
                  </SimpleGrid>
                ) : null}
              </Stack>
            </BaseCard>

            {complaint.resolutionNote || complaint.resolutionEvidenceUrl ? (
              <Stack gap="2">
                <AppAlert
                  status="success"
                  title={COMPLAINT_STATUS_LABELS.RESOLVED.label[locale]}
                  description={complaint.resolutionNote ?? ''}
                />
                {complaint.resolutionEvidenceUrl ? (
                  <Box
                    borderWidth="1px"
                    borderColor="border.default"
                    borderRadius="md"
                    overflow="hidden"
                    maxW="360px"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={complaint.resolutionEvidenceUrl}
                      alt={COMPLAINT_STATUS_LABELS.RESOLVED.label[locale]}
                      style={{ width: '100%', height: 'auto' }}
                    />
                  </Box>
                ) : null}
              </Stack>
            ) : null}

            {/* Resolution Confirm / Reopen Actions */}
            {complaint.status === 'RESOLVED' || complaint.status === 'CLOSED' ? (
              <BaseCard>
                <Stack gap="3">
                  <HStack gap="3" flexWrap="wrap">
                    {complaint.status === 'RESOLVED' ? (
                      <AppButton
                        variant="success"
                        loading={actionBusy}
                        startIcon={
                          <LuCircleCheck size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} />
                        }
                        onClick={handleConfirmResolution}
                      >
                        {tCmp('confirmResolution')}
                      </AppButton>
                    ) : null}

                    <AppButton
                      variant="outline"
                      startIcon={<LuRefreshCw size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} />}
                      onClick={() => setShowReopenForm((prev) => !prev)}
                    >
                      {tCmp('requestReopen')}
                    </AppButton>
                  </HStack>

                  <Text fontSize="xs" color="#566779">
                    {locale === 'hi'
                      ? 'समाधान के 15 दिनों के भीतर पुनः खोलने का अनुरोध किया जा सकता है। पुष्टि न होने पर 7 दिनों में स्वतः बंद।'
                      : 'Reopen eligible within 15 days of resolution • Auto-closes after 7 days if unconfirmed.'}
                  </Text>

                  {showReopenForm ? (
                    <form onSubmit={reopenForm.handleSubmit(handleReopenSubmit)} noValidate>
                      <Stack gap="3">
                        <TextareaField
                          label={tCmp('reopenReasonLabel')}
                          placeholder={tCmp('reopenReasonPlaceholder')}
                          required
                          error={
                            reopenForm.formState.errors.reason?.message
                              ? t(reopenForm.formState.errors.reason.message)
                              : undefined
                          }
                          {...reopenForm.register('reason')}
                        />
                        <HStack gap="2">
                          <AppButton
                            type="submit"
                            variant="danger"
                            loading={reopenForm.formState.isSubmitting}
                          >
                            {tCmp('requestReopen')}
                          </AppButton>
                          <AppButton variant="ghost" onClick={() => setShowReopenForm(false)}>
                            {tCommon('cancel')}
                          </AppButton>
                        </HStack>
                      </Stack>
                    </form>
                  ) : null}

                  {/* 1-5 Star Feedback Rating (C10) */}
                  <Box pt="3" borderTopWidth="1px" borderColor="#E6EDF4">
                    {complaint.feedbackRating ? (
                      <HStack gap="2" color="#19663D">
                        <LuStar size={16} fill="#19663D" />
                        <Text fontSize="sm" fontWeight="700">
                          {locale === 'hi'
                            ? `आपकी रेटिंग: ${complaint.feedbackRating}/5`
                            : `Your Rating: ${complaint.feedbackRating}/5`}
                        </Text>
                        {complaint.feedbackComment ? (
                          <Text fontSize="xs" color="#566779">
                            — {complaint.feedbackComment}
                          </Text>
                        ) : null}
                      </HStack>
                    ) : (
                      <Stack gap="2.5">
                        <Text fontSize="sm" fontWeight="700" color="#191D20">
                          {locale === 'hi' ? 'समाधान गुणवत्ता रेटिंग (1-5)' : 'Rate Resolution Quality (1-5)'}
                        </Text>
                        <HStack gap="1.5">
                          {[1, 2, 3, 4, 5].map((starVal) => (
                            <AppButton
                              key={starVal}
                              type="button"
                              size="sm"
                              variant={rating >= starVal ? 'primary' : 'outline'}
                              onClick={() => setRating(starVal)}
                            >
                              {starVal} ★
                            </AppButton>
                          ))}
                        </HStack>
                        <TextareaField
                          label={locale === 'hi' ? 'फीडबैक टिप्पणी (वैकल्पिक)' : 'Feedback Comment (Optional)'}
                          value={feedbackComment}
                          onChange={(e) => setFeedbackComment(e.target.value)}
                          rows={2}
                        />
                        <Box>
                          <AppButton
                            type="button"
                            size="sm"
                            variant="secondary"
                            loading={feedbackBusy}
                            onClick={async () => {
                              setFeedbackBusy(true);
                              try {
                                await complaintService.submitFeedback(
                                  complaint.id,
                                  { rating, comment: feedbackComment },
                                  user?.id,
                                );
                                await refreshComplaintCaches();
                                notify.success({
                                  title: locale === 'hi' ? 'फीडबैक सहेजा गया' : 'Feedback submitted',
                                });
                              } finally {
                                setFeedbackBusy(false);
                              }
                            }}
                          >
                            {locale === 'hi' ? 'रेटिंग जमा करें' : 'Submit Feedback'}
                          </AppButton>
                        </Box>
                      </Stack>
                    )}
                  </Box>
                </Stack>
              </BaseCard>
            ) : null}

            {/* Officer & Citizen Replies */}
            <BaseCard>
              <Stack gap="4">
                <Text as="h2" textStyle="heading4">
                  {tCmp('repliesTitle')}
                </Text>

                {complaint.replies.length === 0 ? (
                  <Text textStyle="bodySmall" color="fg.muted">
                    {tCommon('noData')}
                  </Text>
                ) : (
                  <Stack gap="3">
                    {complaint.replies.map((reply) => (
                      <Box
                        key={reply.id}
                        p="3"
                        borderRadius="md"
                        bg="bg.muted"
                        borderWidth="1px"
                        borderColor="border.default"
                      >
                        <HStack justifyContent="space-between" mb="1" flexWrap="wrap">
                          <Text textStyle="label" fontWeight="semibold">
                            {reply.authorName}
                          </Text>
                          <Text textStyle="caption" color="fg.muted">
                            {formatDate(reply.createdAt, { locale })}
                          </Text>
                        </HStack>
                        <Text textStyle="bodySmall">{reply.message}</Text>
                      </Box>
                    ))}
                  </Stack>
                )}

                <form onSubmit={replyForm.handleSubmit(handleSendReply)} noValidate>
                  <Stack gap="3">
                    <TextareaField
                      label={tCmp('sendReply')}
                      placeholder={tCmp('replyPlaceholder')}
                      required
                      error={
                        replyForm.formState.errors.message?.message
                          ? t(replyForm.formState.errors.message.message)
                          : undefined
                      }
                      {...replyForm.register('message')}
                    />
                    <AppButton
                      type="submit"
                      variant="primary"
                      loading={replyForm.formState.isSubmitting}
                      startIcon={
                        <LuMessageSquarePlus size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} />
                      }
                    >
                      {tCmp('sendReply')}
                    </AppButton>
                  </Stack>
                </form>
              </Stack>
            </BaseCard>
          </Stack>

          {/* Right Column: Status Timeline */}
          <BaseCard>
            <Stack gap="4">
              <Text as="h2" textStyle="heading4">
                {tCmp('timelineTitle')}
              </Text>
              <Timeline items={timelineItems} />
            </Stack>
          </BaseCard>
        </SimpleGrid>
      </Stack>
    </ResponsiveContainer>
  );
}
