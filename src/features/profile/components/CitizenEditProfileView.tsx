'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { HStack, Stack } from '@chakra-ui/react';
import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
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
  const router = useRouter();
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
    },
  });

  const onSubmit = async (values: EditProfileValues) => {
    setSubmitError(null);
    try {
      const response = await profileService.updateProfile(values, user?.id);
      mockLogin({ user: response.data });
      persistLocalePreference(values.preferredLocale);

      await queryClient.invalidateQueries({ queryKey: QUERY_KEYS.userScoped.all });
      notify.success({ title: tProfile('saveSuccess') });
      router.push(ROUTES.CITIZEN.PROFILE);
      router.refresh();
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
          gradient="linear-gradient(120deg, #E4F3FF, #E8ECFF, #F1E8FF)"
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
