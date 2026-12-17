'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Stack } from '@chakra-ui/react';
import { useRouter } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';
import { AppAlert } from '@/components/feedback/alert';
import { SuccessState } from '@/components/feedback/success-state';
import { RadioField } from '@/components/forms/radio-field';
import { SelectField } from '@/components/forms/select-field';
import { TextField } from '@/components/forms/text-field';
import { AppButton } from '@/components/ui/button';
import { APP_CONFIG } from '@/config/app.config';
import { ROUTES } from '@/config/routes.config';
import { persistLocalePreference } from '@/i18n/locale-helper';
import { profileCompletionSchema } from '@/schemas';
import { AppApiError } from '@/services/api/errors';
import { useAuthStore, usePreferenceStore } from '@/store';
import type { AppLocale } from '@/types';
import { getRoleDashboard } from '@/utils/permissions';
import { sanitizeRedirectPath } from '@/utils/routes';
import { authService } from '../services/auth.service';

type ProfileFormValues = z.infer<typeof profileCompletionSchema>;

const buildWardOptions = (locale: AppLocale) =>
  Array.from({ length: 15 }, (_, index) => {
    const num = String(index + 1).padStart(2, '0');
    return { value: num, label: `${locale === 'hi' ? 'वार्ड' : 'Ward'} ${num}` };
  });

export function CompleteProfileForm() {
  const router = useRouter();
  const locale = useLocale() as AppLocale;
  const t = useTranslations();
  const tAuth = useTranslations('auth');
  const tAcc = useTranslations('accessibility');

  const user = useAuthStore((state) => state.user);
  const mockLogin = useAuthStore((state) => state.mockLogin);
  const setLocale = usePreferenceStore((state) => state.setLocale);

  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isCompleted, setIsCompleted] = useState(false);

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileCompletionSchema),
    defaultValues: {
      fullName: user?.fullName ?? '',
      wardNumber: user?.wardNumber ?? '01',
      preferredLocale: user?.preferredLocale ?? locale,
    },
  });

  if (isCompleted && user) {
    const rawRedirect =
      typeof window !== 'undefined'
        ? new URLSearchParams(window.location.search).get('redirect')
        : null;
    const dashboardRoute = getRoleDashboard(user.role);
    const safeTarget = sanitizeRedirectPath(rawRedirect, dashboardRoute);

    return (
      <SuccessState
        title={tAuth('profileSuccessTitle')}
        description={tAuth('profileSuccessDesc')}
        primaryAction={
          <AppButton variant="primary" onClick={() => router.push(safeTarget)}>
            {tAuth('proceedToPortal')}
          </AppButton>
        }
      />
    );
  }

  const handleProfileSubmit = async (values: ProfileFormValues) => {
    setSubmitError(null);
    try {
      const response = await authService.completeProfile(values);
      const updatedUser = response.data.user;
      mockLogin({ user: updatedUser });
      setLocale(values.preferredLocale);
      persistLocalePreference(values.preferredLocale);
      setIsCompleted(true);
    } catch (error) {
      setSubmitError(
        error instanceof AppApiError ? t(error.messageKey) : t('errors.genericDescription'),
      );
    }
  };

  return (
    <Stack gap="4">
      {!user ? (
        <AppAlert
          status="warning"
          title={tAuth('sessionExpired')}
          description={tAuth('sessionExpiredDesc')}
        />
      ) : null}

      {submitError ? (
        <AppAlert status="error" title={t('errors.genericTitle')} description={submitError} />
      ) : null}

      <form onSubmit={handleSubmit(handleProfileSubmit)} noValidate>
        <Stack gap="4">
          <TextField
            label={tAuth('fullNameLabel')}
            placeholder={tAuth('fullNamePlaceholder')}
            required
            error={errors.fullName?.message ? t(errors.fullName.message) : undefined}
            {...register('fullName')}
          />

          <TextField
            name="maskedMobile"
            label={tAuth('mobileLabel')}
            value={user?.maskedMobile ?? '******0000'}
            readOnly
          />

          <TextField
            name="villageName"
            label={tAuth('gramPanchayatLabel')}
            value={`${APP_CONFIG.activeVillage.name[locale]}, ${APP_CONFIG.activeVillage.district[locale]}`}
            readOnly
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
                onBlur={field.onBlur}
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
                label={t('profile.language')}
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

          <AppButton
            type="submit"
            variant="primary"
            size="lg"
            fullWidth
            loading={isSubmitting}
            disabled={!user}
          >
            {tAuth('saveAndContinue')}
          </AppButton>

          {!user ? (
            <AppButton
              variant="outline"
              size="md"
              fullWidth
              onClick={() => router.push(ROUTES.AUTH.LOGIN)}
            >
              {tAuth('backToLogin')}
            </AppButton>
          ) : null}
        </Stack>
      </form>
    </Stack>
  );
}
