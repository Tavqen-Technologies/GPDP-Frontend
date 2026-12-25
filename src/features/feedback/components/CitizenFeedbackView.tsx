import { Badge, Box, Flex, HStack, SimpleGrid, Stack, Text } from '@chakra-ui/react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { LuEyeOff, LuMessageSquareText, LuSend } from 'react-icons/lu';
import { useLocale, useTranslations } from '@/i18n/I18nContext';
import { useState } from 'react';
import { BaseCard } from '@/components/cards/base-card';
import { PageHero } from '@/components/common/PageHero';
import { ResponsiveContainer } from '@/components/common/responsive-container';
import { Pagination } from '@/components/data-display/pagination';
import { StatusBadge } from '@/components/data-display/status-badge';
import { AppAlert } from '@/components/feedback/alert';
import { EmptyState } from '@/components/feedback/empty-state';
import { ErrorState } from '@/components/feedback/error-state';
import { AppModal } from '@/components/feedback/modal';
import { CardSkeleton } from '@/components/feedback/skeletons';
import { notify } from '@/components/feedback/toast';
import { ImageUpload, type SelectedImageItem } from '@/components/forms/image-upload';
import { SelectField } from '@/components/forms/select-field';
import { SwitchField } from '@/components/forms/switch-field';
import { TextField } from '@/components/forms/text-field';
import { TextareaField } from '@/components/forms/textarea-field';
import { AppButton } from '@/components/ui/button';
import { COMPLAINT_CATEGORY_LABELS, FEEDBACK_KIND_LABELS } from '@/constants/citizen.constants';
import { ROUTES } from '@/config/routes.config';
import { QUERY_KEYS } from '@/lib/query-keys';
import { useMocksReady } from '@/mocks/MockProvider';
import { AppApiError } from '@/services/api/errors';
import { API_ENDPOINTS } from '@/services/api/endpoints';
import { apiPost } from '@/services/api/request';
import { useAuthStore } from '@/store';
import type { AppLocale, CitizenFeedbackItem, CitizenFeedbackKind } from '@/types';
import { formatDate } from '@/utils/format-date';
import { feedbackService } from '../services/feedback.service';

export function CitizenFeedbackView() {
  const locale = useLocale() as AppLocale;
  const queryClient = useQueryClient();
  const t = useTranslations();
  const tCommon = useTranslations('common');
  const tNav = useTranslations('navigation');
  const tErrors = useTranslations('errors');

  const user = useAuthStore((state) => state.user);
  const mocksReady = useMocksReady();

  const [activeTab, setActiveTab] = useState<'SUBMIT' | 'MY_LIST'>('SUBMIT');
  const [kind, setKind] = useState<CitizenFeedbackKind>('FEEDBACK');
  const [categoryId, setCategoryId] = useState('GENERAL');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [hideIdentity, setHideIdentity] = useState(false);
  const [files, setFiles] = useState<SelectedImageItem[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [selectedKindFilter, setSelectedKindFilter] = useState('');
  const [page, setPage] = useState(1);
  const [detailItem, setDetailItem] = useState<CitizenFeedbackItem | null>(null);

  const listQuery = useQuery({
    queryKey: QUERY_KEYS.userScoped.feedbackList(user?.id ?? 'anon', {
      page,
      limit: 6,
      filters: { kind: selectedKindFilter },
    }),
    queryFn: () =>
      feedbackService.listMine(
        { page, limit: 6, kind: selectedKindFilter || undefined },
        user?.id,
      ),
    enabled: mocksReady && Boolean(user?.id),
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    if (subject.trim().length < 3 || message.trim().length < 10) {
      setSubmitError(
        locale === 'hi'
          ? 'कृपया कम से कम 3 अक्षर का विषय और 10 अक्षर का संदेश लिखें।'
          : 'Please enter a subject (min 3 chars) and message (min 10 chars).',
      );
      return;
    }

    setSubmitting(true);
    try {
      const mediaIds: string[] = [];
      for (const item of files) {
        const presign = await apiPost<{ mediaId: string }>(
          API_ENDPOINTS.UPLOADS.PRESIGN,
          { fileName: item.file.name, mimeType: item.file.type || 'image/jpeg', sizeBytes: item.file.size },
          { headers: user?.id ? { 'x-mock-user-id': user.id } : undefined },
        );
        const mediaId = presign.data.mediaId;
        await apiPost(
          API_ENDPOINTS.UPLOADS.COMPLETE,
          { mediaId, previewUrl: item.previewUrl },
          { headers: user?.id ? { 'x-mock-user-id': user.id } : undefined },
        );
        mediaIds.push(mediaId);
      }

      const clientFeedbackId =
        typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
          ? crypto.randomUUID()
          : `cfbk-${Date.now()}`;

      await feedbackService.create(
        {
          clientFeedbackId,
          kind,
          categoryId,
          subject: subject.trim(),
          message: message.trim(),
          hideIdentity,
          mediaIds,
        },
        user?.id,
      );

      notify.success({
        title:
          locale === 'hi'
            ? 'आपका संदेश पंचायत को प्राप्त हो गया है।'
            : 'Your submission has been recorded.',
      });
      setSubject('');
      setMessage('');
      setHideIdentity(false);
      setFiles([]);
      setActiveTab('MY_LIST');
      await queryClient.invalidateQueries({ queryKey: QUERY_KEYS.userScoped.all });
    } catch (error) {
      setSubmitError(
        error instanceof AppApiError
          ? error.statusCode === 429
            ? locale === 'hi'
              ? 'दैनिक फीडबैक सीमा पूर्ण हो गई है। कृपया कल पुनः प्रयास करें।'
              : 'Daily feedback submission limit reached. Please try again tomorrow.'
            : t(error.messageKey)
          : tErrors('genericDescription'),
      );
    } finally {
      setSubmitting(false);
    }
  };

  const categoryOptions = [
    { value: 'GENERAL', label: locale === 'hi' ? 'सामान्य पंचायत सेवा' : 'General Panchayat Services' },
    ...Object.entries(COMPLAINT_CATEGORY_LABELS).map(([key, label]) => ({
      value: key,
      label: label[locale],
    })),
  ];

  const items = listQuery.data?.data.items ?? [];
  const pagination = listQuery.data?.data.pagination;

  return (
    <ResponsiveContainer>
      <Stack gap="5">
        <PageHero
          title={locale === 'hi' ? 'नागरिक फीडबैक व सुझाव' : 'Citizen Feedback & Contact'}
          subtitle={
            locale === 'hi'
              ? 'पंचायत सेवाओं के लिए फीडबैक, सुझाव या संपर्क संदेश भेजें और आधिकारिक उत्तर देखें।'
              : 'Share feedback, community suggestions, or contact messages and track official replies.'
          }
          iconKey="feedback"
          gradient="linear-gradient(120deg, #EBF2F9, #FDFBF7, #FFF5EB)"
          breadcrumb={[
            { label: tNav('home'), href: ROUTES.CITIZEN.ROOT },
            { label: locale === 'hi' ? 'फीडबैक व सुझाव' : 'Citizen Feedback' },
          ]}
        />

        <HStack gap="2.5" flexWrap="wrap">
          <AppButton
            size="sm"
            variant={activeTab === 'SUBMIT' ? 'primary' : 'outline'}
            startIcon={<LuMessageSquareText size={15} />}
            onClick={() => setActiveTab('SUBMIT')}
          >
            {locale === 'hi' ? 'नया फीडबैक भेजें' : 'Submit Feedback'}
          </AppButton>
          <AppButton
            size="sm"
            variant={activeTab === 'MY_LIST' ? 'primary' : 'outline'}
            onClick={() => setActiveTab('MY_LIST')}
          >
            {locale === 'hi' ? 'मेरे फीडबैक' : 'My Feedback'} ({pagination?.totalItems ?? items.length})
          </AppButton>
        </HStack>

        {activeTab === 'SUBMIT' ? (
          <BaseCard>
            <form onSubmit={handleSubmit}>
              <Stack gap="4">
                {submitError ? (
                  <AppAlert status="error" title={tErrors('genericTitle')} description={submitError} />
                ) : null}

                <SimpleGrid columns={{ base: 1, md: 2 }} gap="4">
                  <SelectField
                    label={locale === 'hi' ? 'संदेश का प्रकार' : 'Submission Type'}
                    value={kind}
                    onChange={(v) => setKind(v as CitizenFeedbackKind)}
                    options={[
                      { value: 'FEEDBACK', label: FEEDBACK_KIND_LABELS.FEEDBACK[locale] },
                      { value: 'SUGGESTION', label: FEEDBACK_KIND_LABELS.SUGGESTION[locale] },
                      { value: 'CONTACT', label: FEEDBACK_KIND_LABELS.CONTACT[locale] },
                    ]}
                  />
                  <SelectField
                    label={tCommon('category')}
                    value={categoryId}
                    onChange={setCategoryId}
                    options={categoryOptions}
                  />
                </SimpleGrid>

                <TextField
                  label={locale === 'hi' ? 'विषय' : 'Subject'}
                  placeholder={
                    locale === 'hi' ? 'संक्षिप्त विषय लिखें...' : 'Enter a short subject...'
                  }
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  required
                />

                <TextareaField
                  label={locale === 'hi' ? 'विवरण / संदेश' : 'Message'}
                  placeholder={
                    locale === 'hi'
                      ? 'अपना अनुभव, सुझाव या प्रश्न विस्तार से लिखें...'
                      : 'Write your feedback, suggestion, or message...'
                  }
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  required
                />

                <ImageUpload
                  label={locale === 'hi' ? 'संलग्नक (वैकल्पिक, अधिकतम 3)' : 'Attachments (Optional, max 3)'}
                  maxFiles={3}
                  value={files}
                  onChange={setFiles}
                />

                <Box
                  p="3.5"
                  borderRadius="md"
                  bg="#EBF2F9"
                  borderWidth="1px"
                  borderColor="#DCE5EE"
                >
                  <Stack gap="2">
                    <SwitchField
                      name="hideIdentitySwitch"
                      label={
                        locale === 'hi'
                          ? 'अधिकारियों से नाम/पहचान गोपनीय रखें'
                          : 'Conceal identity from Panchayat staff'
                      }
                      checked={hideIdentity}
                      onCheckedChange={setHideIdentity}
                    />
                    <HStack gap="2" alignItems="flex-start">
                      <LuEyeOff size={15} color="#64748B" style={{ marginTop: '2px', flexShrink: 0 }} />
                      <Text textStyle="caption" color="fg.muted">
                        {locale === 'hi'
                          ? 'यह विकल्प सक्षम करने पर जहां संभव हो अधिकारियों को आपकी पहचान छुपाई जाती है, जबकि यह प्रविष्टि आपके नागरिक खाते से संबद्ध रहती है।'
                          : 'Enabling this conceals your identity from staff where supported, while the submission remains linked to your citizen account.'}
                      </Text>
                    </HStack>
                  </Stack>
                </Box>

                <Box alignSelf="flex-start">
                  <AppButton
                    type="submit"
                    variant="primary"
                    loading={submitting}
                    startIcon={<LuSend size={15} />}
                  >
                    {tCommon('submit')}
                  </AppButton>
                </Box>
              </Stack>
            </form>
          </BaseCard>
        ) : (
          <Stack gap="4">
            <HStack gap="2" flexWrap="wrap">
              {(
                [
                  { id: '', hi: 'सभी', en: 'All' },
                  { id: 'FEEDBACK', hi: 'फीडबैक', en: 'Feedback' },
                  { id: 'SUGGESTION', hi: 'सुझाव', en: 'Suggestion' },
                  { id: 'CONTACT', hi: 'संपर्क', en: 'Contact' },
                ] as const
              ).map((chip) => (
                <AppButton
                  key={chip.id || 'all-kinds'}
                  size="sm"
                  variant={selectedKindFilter === chip.id ? 'primary' : 'outline'}
                  onClick={() => {
                    setSelectedKindFilter(chip.id);
                    setPage(1);
                  }}
                >
                  {chip[locale]}
                </AppButton>
              ))}
            </HStack>

            {!mocksReady || listQuery.isLoading ? (
              <CardSkeleton count={2} />
            ) : listQuery.isError ? (
              <ErrorState
                title={tErrors('genericTitle')}
                description={tErrors('genericDescription')}
                retryLabel={tCommon('retry')}
                onRetry={() => void listQuery.refetch()}
              />
            ) : items.length === 0 ? (
              <EmptyState title={tCommon('noData')} />
            ) : (
              <Stack gap="3">
                {items.map((item) => (
                  <BaseCard key={item.id}>
                    <Stack gap="2.5">
                      <Flex justifyContent="space-between" flexWrap="wrap" gap="2">
                        <HStack gap="2" flexWrap="wrap">
                          <Badge bg="#EBF2F9" color="#0F3D6E">
                            {item.trackingCode}
                          </Badge>
                          <Badge bg="#FFF2E6" color="#E65100">
                            {FEEDBACK_KIND_LABELS[item.kind][locale]}
                          </Badge>
                          {item.hideIdentity ? (
                            <Badge bg="#F1F5F9" color="#475569">
                              {locale === 'hi' ? 'स्टाफ से पहचान गोपनीय' : 'Identity Concealed'}
                            </Badge>
                          ) : null}
                        </HStack>
                        <StatusBadge
                          variant={item.status === 'RESPONDED' ? 'success' : 'info'}
                          label={
                            item.status === 'RESPONDED'
                              ? locale === 'hi'
                                ? 'आधिकारिक उत्तर प्राप्त'
                                : 'Official Reply Received'
                              : locale === 'hi'
                                ? 'समीक्षा हेतु दर्ज'
                                : 'Submitted'
                          }
                        />
                      </Flex>

                      <Text as="h3" textStyle="heading4">
                        {item.subject}
                      </Text>
                      <Text textStyle="bodySmall" color="fg.muted">
                        {item.message}
                      </Text>

                      {item.responses.length > 0 ? (
                        <Box
                          p="3"
                          borderRadius="md"
                          bg="#ECFDF5"
                          borderWidth="1px"
                          borderColor="#A7F3D0"
                        >
                          <Text textStyle="caption" fontWeight="bold" color="#138808">
                            {locale === 'hi' ? 'आधिकारिक उत्तर:' : 'Official Response:'}{' '}
                            {item.responses[0]!.authorName}
                          </Text>
                          <Text textStyle="bodySmall" mt="1">
                            {item.responses[0]!.message}
                          </Text>
                        </Box>
                      ) : null}

                      <HStack justifyContent="space-between" pt="1">
                        <Text textStyle="caption" color="fg.muted">
                          {formatDate(item.createdAt, { locale })}
                        </Text>
                        <AppButton size="sm" variant="outline" onClick={() => setDetailItem(item)}>
                          {tCommon('readMore')}
                        </AppButton>
                      </HStack>
                    </Stack>
                  </BaseCard>
                ))}

                {pagination ? (
                  <Pagination
                    page={pagination.page}
                    totalItems={pagination.totalItems}
                    pageSize={pagination.limit}
                    onPageChange={setPage}
                  />
                ) : null}
              </Stack>
            )}
          </Stack>
        )}

        <AppModal
          open={Boolean(detailItem)}
          onOpenChange={(open) => {
            if (!open) setDetailItem(null);
          }}
          title={detailItem ? `${detailItem.trackingCode} — ${detailItem.subject}` : ''}
        >
          {detailItem ? (
            <Stack gap="3">
              <Text textStyle="bodyMedium">{detailItem.message}</Text>
              <Text textStyle="caption" color="fg.muted">
                {locale === 'hi' ? 'दर्ज तिथि:' : 'Submitted:'}{' '}
                {formatDate(detailItem.createdAt, { locale, includeTime: true })}
              </Text>
              <Stack gap="2" pt="2">
                <Text textStyle="label" fontWeight="bold">
                  {locale === 'hi' ? 'आधिकारिक उत्तर इतिहास' : 'Official Replies'}
                </Text>
                {detailItem.responses.length === 0 ? (
                  <Text textStyle="bodySmall" color="fg.muted">
                    {locale === 'hi' ? 'अभी कोई आधिकारिक उत्तर नहीं।' : 'No official replies yet.'}
                  </Text>
                ) : (
                  detailItem.responses.map((rep) => (
                    <Box key={rep.id} p="3" borderRadius="md" bg="#EBF2F9" borderWidth="1px">
                      <Text textStyle="caption" fontWeight="bold">
                        {rep.authorName} • {formatDate(rep.createdAt, { locale, includeTime: true })}
                      </Text>
                      <Text textStyle="bodySmall" mt="1">
                        {rep.message}
                      </Text>
                    </Box>
                  ))
                )}
              </Stack>
            </Stack>
          ) : null}
        </AppModal>
      </Stack>
    </ResponsiveContainer>
  );
}
