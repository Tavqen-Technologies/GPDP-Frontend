'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Box, chakra, HStack, SimpleGrid, Stack, Text } from '@chakra-ui/react';
import { useQueryClient } from '@tanstack/react-query';
import {
  Construction,
  Droplets,
  Hammer,
  Lightbulb,
  MapPin,
  ShoppingBasket,
  Trash2,
  Waves,
  Zap,
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';
import { VoiceInputButton } from '@/components/accessibility';
import { BaseCard } from '@/components/cards/base-card';
import { PageHeader } from '@/components/common/page-header';
import { ResponsiveContainer } from '@/components/common/responsive-container';
import { AppAlert } from '@/components/feedback/alert';
import { notify } from '@/components/feedback/toast';
import { CheckboxField } from '@/components/forms/checkbox-field';
import { ImageUpload, type SelectedImageItem } from '@/components/forms/image-upload';
import { MobileNumberField } from '@/components/forms/mobile-number-field';
import { SelectField } from '@/components/forms/select-field';
import { TextField } from '@/components/forms/text-field';
import { TextareaField } from '@/components/forms/textarea-field';
import { AppButton, AppLinkButton } from '@/components/ui/button';
import { COMPLAINT_CATEGORY_LABELS } from '@/constants/citizen.constants';
import { ROUTES } from '@/config/routes.config';
import { QUERY_KEYS } from '@/lib/query-keys';
import { AppApiError } from '@/services/api/errors';
import { useAuthStore } from '@/store';
import { ICON_SIZES, ICON_STROKE_WIDTH } from '@/theme';
import type { AppLocale, ComplaintCategory } from '@/types';
import { complaintRegistrationSchema } from '../schemas/complaint.schema';
import { complaintService } from '../services/complaint.service';

type RegistrationFormValues = z.infer<typeof complaintRegistrationSchema>;

const CATEGORY_ICONS: Record<ComplaintCategory, typeof Droplets> = {
  WATER: Droplets,
  ROADS: Construction,
  DRAINAGE: Waves,
  STREET_LIGHT: Lightbulb,
  SANITATION: Trash2,
  ELECTRICITY: Zap,
  RATION: ShoppingBasket,
  CONSTRUCTION_OTHER: Hammer,
};

const CATEGORIES_ORDER: readonly ComplaintCategory[] = [
  'WATER',
  'ROADS',
  'DRAINAGE',
  'STREET_LIGHT',
  'SANITATION',
  'ELECTRICITY',
  'RATION',
  'CONSTRUCTION_OTHER',
];

const WARD_OPTIONS = Array.from({ length: 15 }, (_, index) => {
  const num = String(index + 1).padStart(2, '0');
  return { value: num, label: `वार्ड ${num} / Ward ${num}` };
});

export function ComplaintRegistrationView() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const locale = useLocale() as AppLocale;
  const t = useTranslations();
  const tCommon = useTranslations('common');
  const tNav = useTranslations('navigation');
  const tCmp = useTranslations('complaints');

  const user = useAuthStore((state) => state.user);
  const [selectedImages, setSelectedImages] = useState<SelectedImageItem[]>([]);
  const [gpsCoordinates, setGpsCoordinates] = useState<{ lat: number; lng: number } | undefined>(
    undefined,
  );
  const [gpsFeedback, setGpsFeedback] = useState<string | null>(null);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    register,
    control,
    watch,
    setValue,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegistrationFormValues>({
    resolver: zodResolver(complaintRegistrationSchema),
    defaultValues: {
      category: 'WATER',
      wardNumber: user?.wardNumber ?? '04',
      locality: '',
      landmark: '',
      title: '',
      description: '',
      onBehalf: false,
      behalfOfName: '',
      behalfOfMobile: '',
      isConfidential: false,
    },
  });

  const selectedCategory = watch('category');
  const onBehalf = watch('onBehalf');
  const descriptionValue = watch('description') ?? '';

  const handleCaptureGps = () => {
    setGpsFeedback(null);
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setGpsFeedback(tCmp('gpsUnsupported'));
      return;
    }

    setGpsLoading(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setGpsCoordinates({
          lat: Number(position.coords.latitude.toFixed(5)),
          lng: Number(position.coords.longitude.toFixed(5)),
        });
        setGpsLoading(false);
      },
      () => {
        setGpsFeedback(tCmp('gpsPermissionDenied'));
        setGpsLoading(false);
      },
      { timeout: 8000 },
    );
  };

  const onSubmit = async (values: RegistrationFormValues) => {
    setSubmitError(null);
    try {
      const response = await complaintService.create(
        {
          category: values.category,
          wardNumber: values.wardNumber,
          locality: values.locality,
          landmark: values.landmark,
          title: values.title,
          description: values.description,
          gpsCoordinates,
          images: selectedImages.map((img) => img.previewUrl),
          isConfidential: values.isConfidential,
          behalfOfName: values.onBehalf ? values.behalfOfName : undefined,
          behalfOfMobile: values.onBehalf ? values.behalfOfMobile : undefined,
        },
        user?.id,
      );

      await Promise.all([queryClient.invalidateQueries({ queryKey: QUERY_KEYS.userScoped.all })]);

      notify.success({
        title: tCmp('receiptSuccessBanner'),
        description: response.data.ticketNumber,
      });

      router.push(ROUTES.CITIZEN.COMPLAINT_RECEIPT(response.data.id));
    } catch (error) {
      setSubmitError(
        error instanceof AppApiError ? t(error.messageKey) : t('errors.genericDescription'),
      );
    }
  };

  return (
    <ResponsiveContainer>
      <Stack gap="6" maxW="880px" mx="auto">
        <PageHeader
          title={tCmp('newComplaint')}
          breadcrumb={[
            { label: tNav('home'), href: ROUTES.CITIZEN.ROOT },
            { label: tNav('complaints'), href: ROUTES.CITIZEN.COMPLAINTS },
            { label: tCmp('newComplaint') },
          ]}
          backButton={{ label: tCommon('back'), fallbackHref: ROUTES.CITIZEN.COMPLAINTS }}
        />

        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <Stack gap="5">
            {/* Step 01: Complaint Category */}
            <BaseCard>
              <Stack gap="3">
                <Text as="h2" textStyle="heading4">
                  {tCmp('stepCategory')}
                </Text>
                <SimpleGrid
                  gridTemplateColumns={{
                    base: 'repeat(auto-fit, minmax(140px, 1fr))',
                    md: 'repeat(4, minmax(0, 1fr))',
                  }}
                  gap="3"
                >
                  {CATEGORIES_ORDER.map((categoryCode) => {
                    const IconComp = CATEGORY_ICONS[categoryCode];
                    const isSelected = selectedCategory === categoryCode;
                    return (
                      <chakra.button
                        key={categoryCode}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => setValue('category', categoryCode, { shouldValidate: true })}
                        p="3"
                        minH="64px"
                        borderRadius="lg"
                        borderWidth="2px"
                        borderColor={isSelected ? 'action.primary' : 'border.default'}
                        bg={isSelected ? 'primary.50' : 'bg.surface'}
                        color={isSelected ? 'action.primary' : 'fg.default'}
                        display="flex"
                        flexDirection="column"
                        alignItems="center"
                        justifyContent="center"
                        gap="1.5"
                        textAlign="center"
                      >
                        <IconComp
                          size={ICON_SIZES.md}
                          strokeWidth={ICON_STROKE_WIDTH}
                          aria-hidden="true"
                        />
                        <Text textStyle="bodySmall" fontWeight="semibold">
                          {COMPLAINT_CATEGORY_LABELS[categoryCode][locale]}
                        </Text>
                      </chakra.button>
                    );
                  })}
                </SimpleGrid>
              </Stack>
            </BaseCard>

            {/* Step 02: Location */}
            <BaseCard>
              <Stack gap="4">
                <Text as="h2" textStyle="heading4">
                  {tCmp('stepLocation')}
                </Text>

                <SimpleGrid columns={{ base: 1, md: 3 }} gap="4">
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
                        error={
                          errors.wardNumber?.message ? t(errors.wardNumber.message) : undefined
                        }
                      />
                    )}
                  />
                  <TextField
                    label={tCmp('localityLabel')}
                    placeholder={locale === 'hi' ? 'उदा. राम मंदिर गली' : 'e.g. Ram Mandir Lane'}
                    {...register('locality')}
                  />
                  <TextField
                    label={tCmp('landmarkLabel')}
                    placeholder={locale === 'hi' ? 'उदा. स्कूल के पास' : 'e.g. Near Primary School'}
                    {...register('landmark')}
                  />
                </SimpleGrid>

                <HStack gap="3" flexWrap="wrap" alignItems="center">
                  <AppButton
                    size="sm"
                    variant="outline"
                    loading={gpsLoading}
                    startIcon={<MapPin size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} />}
                    onClick={handleCaptureGps}
                  >
                    {tCmp('getLocationBtn')}
                  </AppButton>
                  {gpsCoordinates ? (
                    <Text textStyle="caption" color="status.success">
                      GPS: {gpsCoordinates.lat}, {gpsCoordinates.lng}
                    </Text>
                  ) : null}
                </HStack>

                {gpsFeedback ? (
                  <Text role="status" aria-live="polite" textStyle="caption" color="fg.muted">
                    {gpsFeedback}
                  </Text>
                ) : null}
              </Stack>
            </BaseCard>

            {/* Step 03: Description + Voice Input */}
            <BaseCard>
              <Stack gap="4">
                <Text as="h2" textStyle="heading4">
                  {tCmp('stepDescription')}
                </Text>

                <TextField
                  label={locale === 'hi' ? 'समस्या का शीर्षक' : 'Complaint Subject'}
                  placeholder={
                    locale === 'hi'
                      ? 'उदा. वार्ड 04 हैंडपंप खराब है'
                      : 'e.g. Ward 04 handpump needs repair'
                  }
                  required
                  error={errors.title?.message ? t(errors.title.message) : undefined}
                  {...register('title')}
                />

                <Stack gap="2">
                  <VoiceInputButton
                    showDisclaimer
                    onTranscript={(transcript) =>
                      setValue(
                        'description',
                        `${descriptionValue ? `${descriptionValue} ` : ''}${transcript}`.slice(
                          0,
                          1000,
                        ),
                        { shouldValidate: true },
                      )
                    }
                  />
                  <Controller
                    control={control}
                    name="description"
                    render={({ field }) => (
                      <TextareaField
                        name={field.name}
                        label={tCmp('descriptionLabel')}
                        placeholder={tCmp('descriptionPlaceholder')}
                        required
                        maxLength={1000}
                        showCharacterCount
                        value={field.value}
                        onChange={field.onChange}
                        onBlur={field.onBlur}
                        error={
                          errors.description?.message ? t(errors.description.message) : undefined
                        }
                      />
                    )}
                  />
                </Stack>
              </Stack>
            </BaseCard>

            {/* Step 04: Photo Upload (Max 3) */}
            <BaseCard>
              <Stack gap="3">
                <Text as="h2" textStyle="heading4">
                  {tCmp('stepPhotos')}
                </Text>
                <ImageUpload
                  label={tCmp('stepPhotos')}
                  maxFiles={3}
                  allowCamera
                  value={selectedImages}
                  onChange={setSelectedImages}
                />
              </Stack>
            </BaseCard>

            {/* Step 05: Additional Options */}
            <BaseCard>
              <Stack gap="4">
                <Text as="h2" textStyle="heading4">
                  {tCmp('stepOptions')}
                </Text>

                <Controller
                  control={control}
                  name="onBehalf"
                  render={({ field }) => (
                    <CheckboxField
                      name={field.name}
                      label={tCmp('onBehalfToggle')}
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  )}
                />

                {onBehalf ? (
                  <SimpleGrid columns={{ base: 1, md: 2 }} gap="4">
                    <TextField
                      label={tCmp('onBehalfName')}
                      required
                      error={
                        errors.behalfOfName?.message ? t(errors.behalfOfName.message) : undefined
                      }
                      {...register('behalfOfName')}
                    />
                    <MobileNumberField
                      label={tCmp('onBehalfMobile')}
                      required
                      error={
                        errors.behalfOfMobile?.message
                          ? t(errors.behalfOfMobile.message)
                          : undefined
                      }
                      {...register('behalfOfMobile')}
                    />
                  </SimpleGrid>
                ) : null}

                <Controller
                  control={control}
                  name="isConfidential"
                  render={({ field }) => (
                    <CheckboxField
                      name={field.name}
                      label={tCmp('confidentialToggle')}
                      helperText={tCmp('confidentialNote')}
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  )}
                />
              </Stack>
            </BaseCard>

            {submitError ? (
              <AppAlert
                status="error"
                title={t('errors.genericTitle')}
                description={submitError}
                action={
                  <AppLinkButton href={ROUTES.CITIZEN.COMPLAINTS} size="sm" variant="outline">
                    {tCmp('title')}
                  </AppLinkButton>
                }
              />
            ) : null}

            {/* Step 06: Submit / Cancel */}
            <BaseCard>
              <Stack gap="3">
                <HStack justifyContent="space-between" flexWrap="wrap" gap="3">
                  <AppLinkButton href={ROUTES.CITIZEN.COMPLAINTS} variant="outline" size="lg">
                    {tCommon('cancel')}
                  </AppLinkButton>

                  <AppButton type="submit" variant="primary" size="lg" loading={isSubmitting}>
                    {tCmp('submitComplaint')}
                  </AppButton>
                </HStack>

                <Text textStyle="caption" color="fg.muted">
                  {tCmp('checkExistingBeforeRetry')}{' '}
                  <Link href={ROUTES.CITIZEN.COMPLAINTS}>{tCmp('title')}</Link>
                </Text>
              </Stack>
            </BaseCard>
          </Stack>
        </form>
      </Stack>
    </ResponsiveContainer>
  );
}
