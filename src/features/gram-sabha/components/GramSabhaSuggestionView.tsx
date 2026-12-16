'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Box, HStack, Stack } from '@chakra-ui/react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';
import { VoiceInputButton } from '@/components/accessibility';
import { BaseCard } from '@/components/cards/base-card';
import { PageHeader } from '@/components/common/page-header';
import { ResponsiveContainer } from '@/components/common/responsive-container';
import { AppAlert } from '@/components/feedback/alert';
import { SuccessState } from '@/components/feedback/success-state';
import { SelectField } from '@/components/forms/select-field';
import { TextField } from '@/components/forms/text-field';
import { TextareaField } from '@/components/forms/textarea-field';
import { AppButton, AppLinkButton } from '@/components/ui/button';
import { ROUTES } from '@/config/routes.config';
import { QUERY_KEYS } from '@/lib/query-keys';
import { useMocksReady } from '@/mocks/MockProvider';
import { AppApiError } from '@/services/api/errors';
import { useAuthStore } from '@/store';
import type { AppLocale } from '@/types';
import { gramSabhaService } from '../services/gram-sabha.service';

const suggestionSchema = z.object({
  topic: z.string().trim().min(3, 'validation.minLength').max(120),
  wardNumber: z.string().trim().min(1, 'validation.required'),
  suggestion: z.string().trim().min(5, 'validation.minLength').max(800),
});

type SuggestionValues = z.infer<typeof suggestionSchema>;

const WARD_OPTIONS = Array.from({ length: 15 }, (_, index) => {
  const num = String(index + 1).padStart(2, '0');
  return { value: num, label: `वार्ड ${num} / Ward ${num}` };
});

export function GramSabhaSuggestionView({ meetingId }: { meetingId: string }) {
  const queryClient = useQueryClient();
  const locale = useLocale() as AppLocale;
  const t = useTranslations();
  const tCommon = useTranslations('common');
  const tNav = useTranslations('navigation');
  const tGram = useTranslations('gramSabha');

  const user = useAuthStore((state) => state.user);
  const mocksReady = useMocksReady();
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const meetingQuery = useQuery({
    queryKey: QUERY_KEYS.public.gramSabhaDetail(meetingId),
    queryFn: () => gramSabhaService.getDetail(meetingId),
    enabled: mocksReady && Boolean(meetingId),
  });

  const {
    register,
    control,
    setValue,
    watch,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SuggestionValues>({
    resolver: zodResolver(suggestionSchema),
    defaultValues: {
      topic: '',
      wardNumber: user?.wardNumber ?? '04',
      suggestion: '',
    },
  });

  const suggestionText = watch('suggestion') ?? '';

  const onSubmit = async (values: SuggestionValues) => {
    setSubmitError(null);
    try {
      const response = await gramSabhaService.submitSuggestion(meetingId, values, user?.id);
      await queryClient.invalidateQueries({ queryKey: QUERY_KEYS.public.all });
      setSubmittedRef(response.data.referenceId);
    } catch (error) {
      setSubmitError(
        error instanceof AppApiError ? t(error.messageKey) : t('errors.genericDescription'),
      );
    }
  };

  if (submittedRef) {
    return (
      <ResponsiveContainer>
        <Box maxW="640px" mx="auto">
          <SuccessState
            title={tGram('suggestionSubmittedTitle')}
            description={`${tGram('referenceIdLabel')}: ${submittedRef}`}
            primaryAction={
              <AppLinkButton href={ROUTES.CITIZEN.GRAM_SABHA_DETAIL(meetingId)} variant="primary">
                {tCommon('back')}
              </AppLinkButton>
            }
          />
        </Box>
      </ResponsiveContainer>
    );
  }

  return (
    <ResponsiveContainer>
      <Stack gap="5" maxW="720px" mx="auto">
        <PageHeader
          title={tGram('submitSuggestionTitle')}
          description={meetingQuery.data?.data.title[locale]}
          breadcrumb={[
            { label: tNav('home'), href: ROUTES.CITIZEN.ROOT },
            { label: tGram('title'), href: ROUTES.CITIZEN.GRAM_SABHA },
            { label: tGram('submitSuggestionTitle') },
          ]}
          backButton={{
            label: tCommon('back'),
            fallbackHref: ROUTES.CITIZEN.GRAM_SABHA_DETAIL(meetingId),
          }}
        />

        {submitError ? (
          <AppAlert status="error" title={t('errors.genericTitle')} description={submitError} />
        ) : null}

        <BaseCard>
          <form onSubmit={handleSubmit(onSubmit)} noValidate>
            <Stack gap="4">
              <TextField
                label={tGram('topicLabel')}
                required
                error={errors.topic?.message ? t(errors.topic.message) : undefined}
                {...register('topic')}
              />

              <Controller
                control={control}
                name="wardNumber"
                render={({ field }) => (
                  <SelectField
                    name={field.name}
                    label={tCommon('ward')}
                    options={WARD_OPTIONS}
                    value={field.value}
                    onChange={field.onChange}
                    required
                    error={errors.wardNumber?.message ? t(errors.wardNumber.message) : undefined}
                  />
                )}
              />

              <Stack gap="2">
                <VoiceInputButton
                  showDisclaimer
                  onTranscript={(transcript) =>
                    setValue(
                      'suggestion',
                      `${suggestionText ? `${suggestionText} ` : ''}${transcript}`.slice(0, 800),
                      { shouldValidate: true },
                    )
                  }
                />
                <Controller
                  control={control}
                  name="suggestion"
                  render={({ field }) => (
                    <TextareaField
                      name={field.name}
                      label={tGram('suggestionDescLabel')}
                      required
                      maxLength={800}
                      showCharacterCount
                      value={field.value}
                      onChange={field.onChange}
                      onBlur={field.onBlur}
                      error={errors.suggestion?.message ? t(errors.suggestion.message) : undefined}
                    />
                  )}
                />
              </Stack>

              <HStack justifyContent="space-between" gap="3">
                <AppLinkButton href={ROUTES.CITIZEN.GRAM_SABHA_DETAIL(meetingId)} variant="outline">
                  {tCommon('cancel')}
                </AppLinkButton>
                <AppButton type="submit" variant="primary" loading={isSubmitting}>
                  {tCommon('submit')}
                </AppButton>
              </HStack>
            </Stack>
          </form>
        </BaseCard>
      </Stack>
    </ResponsiveContainer>
  );
}
