'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { HStack, Stack, Text } from '@chakra-ui/react';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { AppAlert } from '@/components/feedback/alert';
import { TextField } from '@/components/forms/text-field';
import { AppButton } from '@/components/ui/button';
import { ROUTES } from '@/config/routes.config';
import { adminLoginSchema } from '@/schemas';
import { AppApiError } from '@/services/api/errors';
import { useAuthStore } from '@/store';
import { ICON_SIZES, ICON_STROKE_WIDTH } from '@/theme';
import { authService } from '../services/auth.service';

type AdminFormValues = z.infer<typeof adminLoginSchema>;

export function AdminSignInForm() {
  const router = useRouter();
  const t = useTranslations();
  const tAuth = useTranslations('auth');
  const mockLogin = useAuthStore((state) => state.mockLogin);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<AdminFormValues>({
    resolver: zodResolver(adminLoginSchema),
    defaultValues: { adminId: '', passcode: '' },
  });

  const handleAdminSubmit = async (values: AdminFormValues) => {
    setErrorMessage(null);
    try {
      const response = await authService.adminLogin(values);
      mockLogin({ user: response.data.user });
      router.push(ROUTES.ADMIN.ROOT);
    } catch (error) {
      if (error instanceof AppApiError) {
        setErrorMessage(t(error.messageKey));
      } else {
        setErrorMessage(t('errors.genericDescription'));
      }
    }
  };

  return (
    <Stack gap="4">
      <HStack justifyContent="space-between" alignItems="center">
        <Text textStyle="heading4">{tAuth('adminLogin')}</Text>
        <AppButton
          size="sm"
          variant="ghost"
          startIcon={<ArrowLeft size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} />}
          onClick={() => router.push(ROUTES.AUTH.LOGIN)}
        >
          {t('common.back')}
        </AppButton>
      </HStack>

      <AppAlert
        status="warning"
        title={t('common.demoBadge')}
        description={tAuth('backendAuthDisclaimer')}
      />

      {errorMessage ? (
        <AppAlert status="error" title={tAuth('adminLogin')} description={errorMessage} />
      ) : null}

      <form onSubmit={handleSubmit(handleAdminSubmit)} noValidate>
        <Stack gap="4">
          <TextField
            label={tAuth('adminIdLabel')}
            placeholder="admin@tavqen.demo"
            required
            error={errors.adminId?.message ? t(errors.adminId.message) : undefined}
            {...register('adminId')}
          />

          <TextField
            type="password"
            label={tAuth('passcodeLabel')}
            placeholder="••••••"
            required
            error={errors.passcode?.message ? t(errors.passcode.message) : undefined}
            {...register('passcode')}
          />

          <AppButton
            type="submit"
            variant="primary"
            size="lg"
            fullWidth
            loading={isSubmitting}
            startIcon={<ShieldCheck size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} />}
          >
            {tAuth('adminLogin')}
          </AppButton>
        </Stack>
      </form>
    </Stack>
  );
}
