import { zodResolver } from '@hookform/resolvers/zod';
import { Box, chakra, HStack, SimpleGrid, Stack, Text } from '@chakra-ui/react';
import { useQueryClient } from '@tanstack/react-query';
import { LuTriangleAlert, LuConstruction, LuDroplets, LuHammer, LuInfo, LuLightbulb, LuMapPin, LuShoppingBasket, LuTrash2, LuWaves, LuZap } from 'react-icons/lu';
import { Link, useNavigate } from 'react-router-dom';
import { useLocale, useTranslations } from '@/i18n/I18nContext';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';
import { VoiceInputButton } from '@/components/accessibility';
import { BaseCard } from '@/components/cards/base-card';
import { PageHero } from '@/components/common/PageHero';
import { ComplaintDocIllustration } from '@/components/common/ModuleIllustrations';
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
import { API_ENDPOINTS } from '@/services/api/endpoints';
import { AppApiError } from '@/services/api/errors';
import { apiPost, apiPut } from '@/services/api/request';
import { useAuthStore } from '@/store';
import { ICON_SIZES, ICON_STROKE_WIDTH } from '@/theme';
import type { AppLocale, ComplaintCategory } from '@/types';
import { complaintRegistrationSchema } from '../schemas/complaint.schema';
import { complaintService } from '../services/complaint.service';

type RegistrationFormValues = z.infer<typeof complaintRegistrationSchema>;

const CATEGORY_ICONS: Record<ComplaintCategory, typeof LuDroplets> = {
  WATER: LuDroplets,
  ROADS: LuConstruction,
  DRAINAGE: LuWaves,
  STREET_LIGHT: LuLightbulb,
  SANITATION: LuTrash2,
  ELECTRICITY: LuZap,
  RATION: LuShoppingBasket,
  CONSTRUCTION_OTHER: LuHammer,
};

const CATEGORY_COLORS: Record<ComplaintCategory, { bg: string; fg: string }> = {
  WATER: { bg: 'citizen.pastelSkyBg', fg: 'citizen.pastelSkyFg' },
  ROADS: { bg: 'citizen.pastelOrangeBg', fg: 'citizen.pastelOrangeFg' },
  DRAINAGE: { bg: 'citizen.pastelBlueBg', fg: 'citizen.pastelBlueFg' },
  STREET_LIGHT: { bg: 'citizen.pastelAmberBg', fg: 'citizen.pastelAmberFg' },
  SANITATION: { bg: 'citizen.pastelVioletBg', fg: 'citizen.pastelVioletFg' },
  ELECTRICITY: { bg: 'citizen.pastelCoralBg', fg: 'citizen.pastelCoralFg' },
  RATION: { bg: 'citizen.pastelPinkBg', fg: 'citizen.pastelPinkFg' },
  CONSTRUCTION_OTHER: { bg: 'citizen.pastelIndigoBg', fg: 'citizen.pastelIndigoFg' },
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

const buildWardOptions = (locale: AppLocale) =>
  Array.from({ length: 15 }, (_, index) => {
    const num = String(index + 1).padStart(2, '0');
    return { value: num, label: `${locale === 'hi' ? 'वार्ड' : 'Ward'} ${num}` };
  });

export function ComplaintRegistrationView() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const locale = useLocale() as AppLocale;
  const t = useTranslations();
  const tCommon = useTranslations('common');
  const tNav = useTranslations('navigation');
  const tCmp = useTranslations('complaints');

  const user = useAuthStore((state) => state.user);
  const [selectedImages, setSelectedImages] = useState<SelectedImageItem[]>([]);
  const [clientDraftId] = useState(() => `draft-${Date.now()}-${Math.floor(Math.random() * 1000)}`);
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
      // Documented 3-step upload flow (presign -> upload -> complete) for attached files
      const mediaIds: string[] = [];
      for (const img of selectedImages.slice(0, 5)) {
        try {
          const presign = await apiPost<{ mediaId: string; uploadUrl: string }>(
            API_ENDPOINTS.UPLOADS.PRESIGN,
            {
              fileName: img.file?.name || 'complaint-photo.jpg',
              mimeType: img.file?.type || 'image/jpeg',
              sizeBytes: img.file?.size || 120_000,
            },
            { headers: user?.id ? { 'x-mock-user-id': user.id } : undefined },
          );
          await apiPut(`/uploads/mock/${presign.data.mediaId}`, undefined, {
            headers: user?.id ? { 'x-mock-user-id': user.id } : undefined,
          }).catch(() => undefined);
          await apiPost(
            API_ENDPOINTS.UPLOADS.COMPLETE,
            { mediaId: presign.data.mediaId, previewUrl: img.previewUrl },
            { headers: user?.id ? { 'x-mock-user-id': user.id } : undefined },
          ).catch(() => undefined);
          mediaIds.push(presign.data.mediaId);
        } catch {
          // Continue cleanly if mock upload step skipped
        }
      }

      const response = await complaintService.create(
        {
          clientDraftId,
          category: values.category,
          categoryId: values.category,
          wardNumber: values.wardNumber,
          wardId: `ward-${values.wardNumber.padStart(2, '0')}`,
          locality: values.locality,
          location: values.locality,
          landmark: values.landmark,
          title: values.title,
          description: values.description,
          gpsCoordinates,
          images: selectedImages.slice(0, 5).map((img) => img.previewUrl),
          mediaIds,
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

      navigate(ROUTES.CITIZEN.COMPLAINT_RECEIPT(response.data.id));
    } catch (error) {
      setSubmitError(
        error instanceof AppApiError ? t(error.messageKey) : t('errors.genericDescription'),
      );
    }
  };

  return (
    <ResponsiveContainer>
      <Stack gap="5">
        <PageHero
          title={tCmp('newComplaint')}
          subtitle={
            locale === 'hi'
              ? 'अपनी समस्या दर्ज करें और उसकी स्थिति आसानी से ट्रैक करें। स्थान तथा ज़रूरी प्रमाण जोड़ने से कार्रवाई में सहायता मिलती है।'
              : 'Describe the issue with ward, landmark, and photos and track its resolution easily.'
          }
          iconKey="complaints"
          gradient="linear-gradient(120deg, #FFF1E6, #FFE3D2, #FFF8F1)"
          illustration={<ComplaintDocIllustration />}
          breadcrumb={[
            { label: tNav('home'), href: ROUTES.CITIZEN.ROOT },
            { label: tCmp('newComplaint') },
          ]}
          primaryAction={
            <AppLinkButton href={ROUTES.CITIZEN.COMPLAINTS} size="sm" variant="outline">
              {tCmp('title')}
            </AppLinkButton>
          }
        />

        {/* Emergency Notice Banner (PDF Pages 02 & 15) */}
        <HStack
          bg="citizen.emergencyBg"
          color="citizen.emergencyFg"
          borderWidth="1px"
          borderColor="citizen.emergencyBorder"
          borderRadius="lg"
          px="4"
          py="3"
          gap="2.5"
          alignItems="flex-start"
        >
          <LuTriangleAlert
            size={ICON_SIZES.sm}
            strokeWidth={ICON_STROKE_WIDTH}
            style={{ flexShrink: 0, marginTop: '2px' }}
            aria-hidden="true"
          />
          <Text fontSize="sm" fontWeight="medium">
            {locale === 'hi'
              ? 'आपात स्थिति में पोर्टल के बजाय संबंधित आपातकालीन सेवा से संपर्क करें।'
              : 'In medical, fire, or law-enforcement emergencies, contact helpline 112 directly instead of waiting for portal action.'}
          </Text>
        </HStack>

        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <Stack gap="5">
            {/* Section 1: Problem Category */}
            <BaseCard>
              <Stack gap="3.5">
                <Text as="h2" textStyle="heading4">
                  {tCmp('stepCategory')} *
                </Text>
                <SimpleGrid columns={{ base: 2, md: 4 }} gap="2.5">
                  {CATEGORIES_ORDER.map((categoryCode) => {
                    const IconComp = CATEGORY_ICONS[categoryCode];
                    const catColor = CATEGORY_COLORS[categoryCode];
                    const isSelected = selectedCategory === categoryCode;
                    return (
                      <chakra.button
                        key={categoryCode}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => setValue('category', categoryCode, { shouldValidate: true })}
                        px="3"
                        py="2.5"
                        minH="52px"
                        borderRadius="12px"
                        borderWidth="1.5px"
                        borderColor={isSelected ? 'citizen.borderSelected' : 'border.default'}
                        bg={isSelected ? 'citizen.surfaceSoft' : 'bg.surface'}
                        color={isSelected ? 'citizen.link' : 'fg.default'}
                        display="flex"
                        alignItems="center"
                        justifyContent="flex-start"
                        gap="2.5"
                        textAlign="start"
                        fontWeight="semibold"
                        fontSize="sm"
                        transition="all 150ms ease"
                        _hover={{
                          borderColor: 'citizen.borderSelected',
                          bg: 'citizen.surfaceSoft',
                        }}
                      >
                        <Box
                          as="span"
                          display="inline-flex"
                          alignItems="center"
                          justifyContent="center"
                          w="34px"
                          h="34px"
                          borderRadius="full"
                          bg={catColor.bg}
                          color={catColor.fg}
                          flexShrink={0}
                          aria-hidden="true"
                        >
                          <IconComp size={17} strokeWidth={ICON_STROKE_WIDTH} />
                        </Box>
                        <span>{COMPLAINT_CATEGORY_LABELS[categoryCode][locale]}</span>
                      </chakra.button>
                    );
                  })}
                </SimpleGrid>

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
                    style={{ flexShrink: 0 }}
                    aria-hidden="true"
                  />
                  <Text fontSize="xs" fontWeight="medium">
                    {locale === 'hi'
                      ? 'बिजली और राशन संबंधी मामले संबंधित विभाग को संदर्भित किए जा सकते हैं।'
                      : 'Electricity and ration issues may be routed to the respective line department.'}
                  </Text>
                </HStack>
              </Stack>
            </BaseCard>

            {/* Section 2: Location & Description */}
            <BaseCard>
              <Stack gap="4">
                <Text as="h2" textStyle="heading4">
                  {locale === 'hi' ? '2. स्थान और विवरण *' : '2. Location & Description *'}
                </Text>

                <SimpleGrid columns={{ base: 1, md: 3 }} gap="4">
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
                  <TextField
                    label={tCmp('localityLabel')}
                    placeholder={locale === 'hi' ? 'उदा. राम मंदिर गली' : 'e.g. Ram Mandir Lane'}
                    {...register('locality')}
                  />
                  <TextField
                    label={tCmp('landmarkLabel')}
                    placeholder={locale === 'hi' ? 'उदा. प्राथमिक स्कूल के पास' : 'e.g. Near School'}
                    {...register('landmark')}
                  />
                </SimpleGrid>

                <Box
                  bg="citizen.infoBg"
                  color="citizen.infoFg"
                  borderWidth="1px"
                  borderColor="citizen.infoBorder"
                  borderRadius="md"
                  p="3"
                >
                  <HStack
                    gap="3"
                    flexWrap="wrap"
                    alignItems="center"
                    justifyContent="space-between"
                  >
                    <AppButton
                      size="sm"
                      variant="outline"
                      loading={gpsLoading}
                      startIcon={<LuMapPin size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} />}
                      onClick={handleCaptureGps}
                    >
                      {tCmp('getLocationBtn')}
                    </AppButton>
                    {gpsCoordinates ? (
                      <Text fontSize="xs" fontWeight="semibold" color="action.primary">
                        GPS: {gpsCoordinates.lat}, {gpsCoordinates.lng}
                      </Text>
                    ) : null}
                  </HStack>
                  {gpsFeedback ? (
                    <Text role="status" aria-live="polite" fontSize="xs" mt="1.5">
                      {gpsFeedback}
                    </Text>
                  ) : null}
                </Box>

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
                  <HStack justifyContent="flex-end">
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
                  </HStack>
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

            {/* Section 3: Photos & Additional Options */}
            <BaseCard>
              <Stack gap="4">
                <Text as="h2" textStyle="heading4">
                  {locale === 'hi' ? '3. फोटो और अतिरिक्त विकल्प' : '3. Photos & Additional Options'}
                </Text>

                <Box
                  bg="citizen.surfaceGreen"
                  borderWidth="1px"
                  borderColor="citizen.borderGreen"
                  borderRadius="lg"
                  p="4"
                >
                  <ImageUpload
                    label={tCmp('stepPhotos')}
                    maxFiles={5}
                    allowCamera
                    value={selectedImages}
                    onChange={setSelectedImages}
                  />
                  <Text fontSize="xs" color="#566779" mt="2">
                    {locale === 'hi'
                      ? 'अधिकतम 5 फ़ाइलें संलग्न करें (दैनिक सीमा: 10 शिकायतें/दिन)।'
                      : 'Attach up to 5 files per complaint (Limit: 10 complaints/day).'}
                  </Text>
                </Box>

                <SimpleGrid columns={{ base: 1, md: 2 }} gap="4">
                  <Box p="3" borderWidth="1px" borderColor="border.default" borderRadius="md">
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
                  </Box>

                  <Box p="3" borderWidth="1px" borderColor="border.default" borderRadius="md">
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
                  </Box>
                </SimpleGrid>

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

            <Stack gap="2">
              <HStack gap="3" flexWrap="wrap">
                <AppLinkButton href={ROUTES.CITIZEN.COMPLAINTS} variant="outline" size="md">
                  {tCommon('cancel')}
                </AppLinkButton>

                <AppButton type="submit" variant="primary" size="md" loading={isSubmitting}>
                  {tCmp('submitComplaint')}
                </AppButton>
              </HStack>

              <Text textStyle="caption" color="fg.muted">
                {tCmp('checkExistingBeforeRetry')}{' '}
                <Link to={ROUTES.CITIZEN.COMPLAINTS}>{tCmp('title')}</Link>
              </Text>
            </Stack>
          </Stack>
        </form>
      </Stack>
    </ResponsiveContainer>
  );
}
