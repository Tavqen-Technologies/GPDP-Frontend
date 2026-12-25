import { zodResolver } from '@hookform/resolvers/zod';
import { Badge, Box, chakra, HStack, SimpleGrid, Stack, Text } from '@chakra-ui/react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { LuInfo } from 'react-icons/lu';
import { useLocale, useTranslations } from '@/i18n/I18nContext';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';
import { VoiceInputButton } from '@/components/accessibility';
import { BaseCard } from '@/components/cards/base-card';
import { PageHero } from '@/components/common/PageHero';
import { GramSabhaMeetingIllustration } from '@/components/common/ModuleIllustrations';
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
import { CITIZEN_PASTEL_BADGES, ICON_SIZES, ICON_STROKE_WIDTH } from '@/theme';
import type { AppLocale } from '@/types';
import { gramSabhaService } from '../services/gram-sabha.service';
import { GramSabhaSubNav } from './GramSabhaSubNav';

const suggestionSchema = z.object({
  topic: z.string().trim().min(3, 'validation.minLength').max(120),
  wardNumber: z.string().trim().min(1, 'validation.required'),
  suggestion: z.string().trim().min(5, 'validation.minLength').max(800),
});

type SuggestionValues = z.infer<typeof suggestionSchema>;

const buildWardOptions = (locale: AppLocale) =>
  Array.from({ length: 15 }, (_, index) => {
    const num = String(index + 1).padStart(2, '0');
    return { value: num, label: `${locale === 'hi' ? 'वार्ड' : 'Ward'} ${num}` };
  });

const PRESET_TOPICS = [
  { hi: 'पेयजल / नाली', en: 'Drinking Water / Drain' },
  { hi: 'सड़क / प्रकाश', en: 'Road / Street Light' },
  { hi: 'शिक्षा / स्वास्थ्य', en: 'Education / Health' },
  { hi: 'अन्य विकास', en: 'Other Development' },
];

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

  const selectedTopic = watch('topic') ?? '';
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

  const submittedSuggestions = meetingQuery.data?.data.suggestions ?? [];

  return (
    <ResponsiveContainer>
      <Stack gap="5">
        <PageHero
          compact
          title={tGram('submitSuggestionTitle')}
          subtitle={meetingQuery.data?.data.title[locale]}
          iconKey="gramSabha"
          gradient="linear-gradient(120deg, #EDE9FE, #FCE7F3, #F5F3FF)"
          illustration={<GramSabhaMeetingIllustration />}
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

        <GramSabhaSubNav activeTab="suggestion" meetingId={meetingId} />

        {submittedRef ? (
          <Box maxW="640px" mx="auto" w="full">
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
        ) : (
          /* 2-Column PDF Split: Form on Left + Submitted History on Right (Pages 10 & 23) */
          <SimpleGrid columns={{ base: 1, lg: 12 }} gap="5" alignItems="start">
            <Box gridColumn={{ lg: 'span 7' }}>
              <BaseCard>
                <form onSubmit={handleSubmit(onSubmit)} noValidate>
                  <Stack gap="4">
                    <Text as="h2" textStyle="heading4">
                      {locale === 'hi' ? 'नया सुझाव भेजें' : 'Submit New Suggestion'}
                    </Text>

                    {submitError ? (
                      <AppAlert
                        status="error"
                        title={t('errors.genericTitle')}
                        description={submitError}
                      />
                    ) : null}

                    <Stack gap="2">
                      <Text textStyle="label" fontWeight="semibold">
                        {locale === 'hi' ? 'विषय चुनें' : 'Quick Topic'}
                      </Text>
                      <SimpleGrid columns={{ base: 2, sm: 2 }} gap="2">
                        {PRESET_TOPICS.map((preset) => {
                          const label = preset[locale];
                          const active = selectedTopic === label;
                          return (
                            <chakra.button
                              key={label}
                              type="button"
                              aria-pressed={active}
                              onClick={() => setValue('topic', label, { shouldValidate: true })}
                              px="3"
                              py="2"
                              borderRadius="12px"
                              borderWidth="1.5px"
                              borderColor={active ? '#5288E8' : '#D7E1EB'}
                              bg={active ? '#DFE8FF' : '#FFFFFF'}
                              color={active ? '#174D88' : '#344553'}
                              fontSize="sm"
                              fontWeight="semibold"
                              _hover={{
                                bg: active ? '#DFE8FF' : '#F6FAFD',
                                color: active ? '#174D88' : '#075A95',
                              }}
                            >
                              {label}
                            </chakra.button>
                          );
                        })}
                      </SimpleGrid>
                    </Stack>

                    <SimpleGrid columns={{ base: 1, sm: 2 }} gap="4">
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
                            options={buildWardOptions(locale)}
                            value={field.value}
                            onChange={field.onChange}
                            required
                            error={
                              errors.wardNumber?.message ? t(errors.wardNumber.message) : undefined
                            }
                          />
                        )}
                      />
                    </SimpleGrid>

                    <Stack gap="2">
                      <HStack justifyContent="space-between" flexWrap="wrap" gap="2">
                        <Text textStyle="label" fontWeight="semibold">
                          {tGram('suggestionDescLabel')} *
                        </Text>
                        <VoiceInputButton
                          showDisclaimer
                          onTranscript={(transcript) =>
                            setValue(
                              'suggestion',
                              `${suggestionText ? `${suggestionText} ` : ''}${transcript}`.slice(
                                0,
                                800,
                              ),
                              { shouldValidate: true },
                            )
                          }
                        />
                      </HStack>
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
                            error={
                              errors.suggestion?.message ? t(errors.suggestion.message) : undefined
                            }
                          />
                        )}
                      />
                    </Stack>

                    <HStack
                      bg="citizen.infoBg"
                      color="citizen.infoFg"
                      borderWidth="1px"
                      borderColor="citizen.infoBorder"
                      borderRadius="md"
                      px="3.5"
                      py="2.5"
                      gap="2"
                    >
                      <LuInfo
                        size={ICON_SIZES.sm}
                        strokeWidth={ICON_STROKE_WIDTH}
                        aria-hidden="true"
                      />
                      <Text fontSize="xs" fontWeight="medium">
                        {locale === 'hi'
                          ? 'सुझाव अधिकृत समीक्षा के बाद एजेंडा में शामिल किया जा सकता है।'
                          : 'Submitted suggestions may be included in the official meeting agenda after review.'}
                      </Text>
                    </HStack>

                    <HStack gap="3" flexWrap="wrap">
                      <AppButton type="submit" variant="primary" loading={isSubmitting}>
                        {tCommon('submit')}
                      </AppButton>
                      <AppLinkButton
                        href={ROUTES.CITIZEN.GRAM_SABHA_DETAIL(meetingId)}
                        variant="outline"
                      >
                        {tCommon('cancel')}
                      </AppLinkButton>
                    </HStack>
                  </Stack>
                </form>
              </BaseCard>
            </Box>

            <Box gridColumn={{ lg: 'span 5' }}>
              <BaseCard>
                <Stack gap="3.5">
                  <Text as="h2" textStyle="heading4">
                    {locale === 'hi'
                      ? `मेरे भेजे हुए सुझाव (${submittedSuggestions.length})`
                      : `Submitted Suggestions (${submittedSuggestions.length})`}
                  </Text>

                  {submittedSuggestions.length === 0 ? (
                    <Text textStyle="bodySmall" color="fg.muted">
                      {tCommon('noData')}
                    </Text>
                  ) : (
                    <Stack gap="2.5">
                      {submittedSuggestions.map((sug) => (
                        <Box
                          key={sug.id}
                          p="3.5"
                          borderRadius="md"
                          borderWidth="1px"
                          borderColor="border.default"
                          bg="bg.surface"
                        >
                          <HStack justifyContent="space-between" mb="1.5" flexWrap="wrap" gap="2">
                            <Badge
                              bg={CITIZEN_PASTEL_BADGES.green.bg}
                              color={CITIZEN_PASTEL_BADGES.green.color}
                              size="sm"
                              borderRadius="full"
                              px="2.5"
                            >
                              {sug.referenceId}
                            </Badge>
                            <Text fontSize="xs" color="fg.muted">
                              {tCommon('ward')} {sug.wardNumber}
                            </Text>
                          </HStack>
                          <Text fontSize="sm" fontWeight="bold" color="fg.default" mb="1">
                            {sug.topic}
                          </Text>
                          <Text textStyle="bodySmall" color="fg.muted">
                            {sug.suggestion}
                          </Text>
                        </Box>
                      ))}
                    </Stack>
                  )}
                </Stack>
              </BaseCard>
            </Box>
          </SimpleGrid>
        )}
      </Stack>
    </ResponsiveContainer>
  );
}
