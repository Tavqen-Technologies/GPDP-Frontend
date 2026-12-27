import { zodResolver } from '@hookform/resolvers/zod';
import { HStack, SimpleGrid, Stack } from '@chakra-ui/react';
import { useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { useLocale, useTranslations } from '@/i18n/I18nContext';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';
import { BaseCard } from '@/components/cards/base-card';
import { PageHero } from '@/components/common/PageHero';
import { ResponsiveContainer } from '@/components/common/responsive-container';
import { AppAlert } from '@/components/feedback/alert';
import { notify } from '@/components/feedback/toast';
import { ImageUpload, type SelectedImageItem } from '@/components/forms/image-upload';
import { RadioField } from '@/components/forms/radio-field';
import { SelectField } from '@/components/forms/select-field';
import { TextField } from '@/components/forms/text-field';
import { AppButton, AppLinkButton } from '@/components/ui/button';
import { ROUTES } from '@/config/routes.config';
import { persistLocalePreference } from '@/i18n/locale-helper';
import { QUERY_KEYS } from '@/lib/query-keys';
import { profileCompletionSchema } from '@/schemas';
import { AppApiError } from '@/services/api/errors';
import { useAuthStore } from '@/store';
import type { AppLocale } from '@/types';
import { profileService } from '../services/profile.service';

type EditProfileValues = z.infer<typeof profileCompletionSchema>;

const buildWardOptions = (locale: AppLocale) =>
  Array.from({ length: 15 }, (_, index) => {
    const num = String(index + 1).padStart(2, '0');
    return { value: num, label: `${locale === 'hi' ? 'वार्ड' : 'Ward'} ${num}` };
  });

export function CitizenEditProfileView() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const locale = useLocale() as AppLocale;
  const t = useTranslations();
  const tCommon = useTranslations('common');
  const tNav = useTranslations('navigation');
  const tAuth = useTranslations('auth');
  const tProfile = useTranslations('profile');
  const tAcc = useTranslations('accessibility');

  const user = useAuthStore((state) => state.user);
  const mockLogin = useAuthStore((state) => state.mockLogin);

  const [avatarFiles, setAvatarFiles] = useState<SelectedImageItem[]>([]);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<EditProfileValues>({
    resolver: zodResolver(profileCompletionSchema),
    defaultValues: {
      fullName: user?.fullName ?? '',
      wardNumber: user?.wardNumber ?? '01',
      preferredLocale: user?.preferredLocale ?? locale,
      gender: user?.gender,
      dob: user?.dob ?? '',
      guardianName: user?.guardianName ?? '',
      address: user?.address ?? '',
      occupation: user?.occupation ?? '',
      villageName: user?.villageName ?? 'Umarwada',
    },
  });

  const onSubmit = async (values: EditProfileValues) => {
    setSubmitError(null);
    try {
      let encodedAvatarUrl: string | undefined;
      const pickedFile = avatarFiles[0]?.file;
      if (pickedFile) {
        encodedAvatarUrl = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '');
          reader.onerror = () => reject(new Error('File read failed'));
          reader.readAsDataURL(pickedFile);
        });
      }

      const response = await profileService.updateProfile(
        {
          ...values,
          ...(encodedAvatarUrl ? { avatarUrl: encodedAvatarUrl } : {}),
          expectedVersion: user?.version,
        },
        user?.id,
      );
      mockLogin({ user: response.data });
      persistLocalePreference(values.preferredLocale);

      await queryClient.invalidateQueries({ queryKey: QUERY_KEYS.userScoped.all });
      notify.success({ title: tProfile('saveSuccess') });
      navigate(ROUTES.CITIZEN.PROFILE);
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
          compact
          title={tProfile('editProfile')}
          breadcrumb={[
            { label: tNav('home'), href: ROUTES.CITIZEN.ROOT },
            { label: tProfile('title'), href: ROUTES.CITIZEN.PROFILE },
            { label: tProfile('editProfile') },
          ]}
          iconKey="profile"
          gradient="linear-gradient(120deg, #EBF2F9, #FDFBF7, #FFF5EB)"
          backButton={{ label: tCommon('back'), fallbackHref: ROUTES.CITIZEN.PROFILE }}
        />

        {submitError ? (
          <AppAlert status="error" title={t('errors.genericTitle')} description={submitError} />
        ) : null}

        <BaseCard>
          <form onSubmit={handleSubmit(onSubmit)} noValidate>
            <Stack gap="4">
              <TextField
                label={tAuth('fullNameLabel')}
                required
                error={errors.fullName?.message ? t(errors.fullName.message) : undefined}
                {...register('fullName')}
              />

              <SimpleGrid columns={{ base: 1, md: 2 }} gap="4">
                <TextField
                  label={locale === 'hi' ? 'मोबाइल नंबर (अपरिवर्तनीय)' : 'Mobile Number (Read-only)'}
                  value={user?.maskedMobile ?? ''}
                  disabled
                  readOnly
                />
                <TextField
                  label={locale === 'hi' ? 'ईमेल (अपरिवर्तनीय)' : 'Email (Read-only)'}
                  value={user?.email ?? '-'}
                  disabled
                  readOnly
                />
              </SimpleGrid>

              <SimpleGrid columns={{ base: 1, md: 2 }} gap="4">
                <Controller
                  control={control}
                  name="gender"
                  render={({ field }) => (
                    <SelectField
                      name={field.name}
                      label={locale === 'hi' ? 'लिंग' : 'Gender'}
                      value={field.value ?? ''}
                      onChange={(val) => field.onChange(val ? (val as 'MALE' | 'FEMALE' | 'OTHER') : undefined)}
                      options={[
                        { value: 'MALE', label: locale === 'hi' ? 'पुरुष' : 'Male' },
                        { value: 'FEMALE', label: locale === 'hi' ? 'महिला' : 'Female' },
                        { value: 'OTHER', label: locale === 'hi' ? 'अन्य' : 'Other' },
                      ]}
                    />
                  )}
                />
                <TextField
                  type="date"
                  label={locale === 'hi' ? 'जन्म तिथि' : 'Date of Birth'}
                  {...register('dob')}
                />
              </SimpleGrid>

              <SimpleGrid columns={{ base: 1, md: 2 }} gap="4">
                <TextField
                  label={locale === 'hi' ? 'पिता / अभिभावक का नाम' : 'Guardian Name'}
                  {...register('guardianName')}
                />
                <TextField
                  label={locale === 'hi' ? 'व्यवसाय / कार्य' : 'Occupation'}
                  {...register('occupation')}
                />
              </SimpleGrid>

              <SimpleGrid columns={{ base: 1, md: 2 }} gap="4">
                <TextField
                  label={locale === 'hi' ? 'ग्राम' : 'Village'}
                  {...register('villageName')}
                />
                <Controller
                  control={control}
                  name="wardNumber"
                  render={({ field }) => (
                    <SelectField
                      name={field.name}
                      label={tAuth('wardLabel')}
                      options={buildWardOptions(locale)}
                      value={field.value}
                      onChange={field.onChange}
                      required
                      error={errors.wardNumber?.message ? t(errors.wardNumber.message) : undefined}
                    />
                  )}
                />
              </SimpleGrid>

              <TextField
                label={locale === 'hi' ? 'पूरा पता' : 'Address'}
                {...register('address')}
              />

              <Controller
                control={control}
                name="preferredLocale"
                render={({ field }) => (
                  <RadioField
                    name={field.name}
                    label={tProfile('language')}
                    orientation="horizontal"
                    value={field.value}
                    onChange={field.onChange}
                    options={[
                      { value: 'hi', label: tAcc('hindi') },
                      { value: 'en', label: tAcc('english') },
                    ]}
                  />
                )}
              />

              <ImageUpload
                label={locale === 'hi' ? 'प्रोफ़ाइल चित्र (वैकल्पिक)' : 'Profile Photo (Optional)'}
                maxFiles={1}
                value={avatarFiles}
                onChange={setAvatarFiles}
              />

              <HStack justifyContent="space-between" gap="3">
                <AppLinkButton href={ROUTES.CITIZEN.PROFILE} variant="outline">
                  {tCommon('cancel')}
                </AppLinkButton>
                <AppButton type="submit" variant="primary" loading={isSubmitting}>
                  {tCommon('save')}
                </AppButton>
              </HStack>
            </Stack>
          </form>
        </BaseCard>
      </Stack>
    </ResponsiveContainer>
  );
}
