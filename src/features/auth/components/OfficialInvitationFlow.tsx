'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Badge, HStack, Stack, Text } from '@chakra-ui/react';
import { ArrowLeft, CheckCircle2, UserCheck } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { BaseCard } from '@/components/cards/base-card';
import { AppAlert } from '@/components/feedback/alert';
import { TextField } from '@/components/forms/text-field';
import { AppButton } from '@/components/ui/button';
import { environment } from '@/config/environment';
import { ROLES_CONFIG } from '@/config/roles.config';
import { ROUTES } from '@/config/routes.config';
import { MOCK_INVITATIONS } from '@/mocks/data/mock-db';
import { invitationCodeSchema } from '@/schemas';
import { AppApiError } from '@/services/api/errors';
import { useAuthStore } from '@/store';
import { ICON_SIZES, ICON_STROKE_WIDTH } from '@/theme';
import type { AppLocale, MockUser } from '@/types';
import { getRoleDashboard } from '@/utils/permissions';
import { authService, type VerifyInvitationResponse } from '../services/auth.service';

type InvitationFormValues = z.infer<typeof invitationCodeSchema>;

export function OfficialInvitationFlow() {
  const router = useRouter();
  const locale = useLocale() as AppLocale;
  const t = useTranslations();
  const tAuth = useTranslations('auth');
  const mockLogin = useAuthStore((state) => state.mockLogin);
  const setPendingVerification = useAuthStore((state) => state.setPendingVerification);

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [verifiedData, setVerifiedData] = useState<VerifyInvitationResponse | null>(null);

  const {
    register,
    setValue,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<InvitationFormValues>({
    resolver: zodResolver(invitationCodeSchema),
    defaultValues: { code: '' },
  });

  const handleVerifyInvitation = async (values: InvitationFormValues) => {
    setErrorMessage(null);
    setVerifiedData(null);

    try {
      const response = await authService.verifyInvitation({ code: values.code });
      const payload = response.data;

      if (payload.status === 'PENDING' && payload.user) {
        setPendingVerification(payload.user);
        router.push(ROUTES.AUTH.ACCESS_PENDING);
        return;
      }

      if (payload.status === 'DENIED') {
        router.push(ROUTES.ACCESS_DENIED);
        return;
      }

      setVerifiedData(payload);
    } catch (error) {
      if (error instanceof AppApiError) {
        setErrorMessage(t(error.messageKey));
      } else {
        setErrorMessage(t('errors.genericDescription'));
      }
    }
  };

  const handleProceed = (verifiedUser: MockUser) => {
    mockLogin({ user: verifiedUser });
    router.push(getRoleDashboard(verifiedUser.role));
  };

  const showDevPresets = process.env.NODE_ENV !== 'production' && !environment.isProduction;

  return (
    <Stack gap="4">
      <HStack justifyContent="space-between" alignItems="center">
        <Text textStyle="heading4">{tAuth('invitationTitle')}</Text>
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
        status="info"
        title={tAuth('officialLogin')}
        description={tAuth('officialLoginDesc')}
      />

      {errorMessage ? (
        <AppAlert status="error" title={t('errors.genericTitle')} description={errorMessage} />
      ) : null}

      {verifiedData?.status === 'APPROVED' && verifiedData.user ? (
        <BaseCard>
          <Stack gap="3">
            <HStack gap="2">
              <CheckCircle2
                size={ICON_SIZES.md}
                strokeWidth={ICON_STROKE_WIDTH}
                aria-hidden="true"
              />
              <Text textStyle="heading4">{tAuth('appointmentVerified')}</Text>
              <Badge colorPalette="green" size="sm">
                {ROLES_CONFIG[verifiedData.invitation.role].displayName[locale]}
              </Badge>
            </HStack>
            <Text textStyle="bodyMedium">{verifiedData.invitation.fullName}</Text>
            <Text textStyle="bodySmall" color="fg.muted">
              {verifiedData.invitation.designation}
            </Text>
            <AppButton
              variant="primary"
              size="lg"
              fullWidth
              onClick={() => handleProceed(verifiedData.user!)}
            >
              {tAuth('proceedToDashboard')}
            </AppButton>
          </Stack>
        </BaseCard>
      ) : (
        <form onSubmit={handleSubmit(handleVerifyInvitation)} noValidate>
          <Stack gap="4">
            <TextField
              label={tAuth('invitationCodeLabel')}
              placeholder={tAuth('invitationCodePlaceholder')}
              required
              error={errors.code?.message ? t(errors.code.message) : undefined}
              {...register('code')}
            />
            <AppButton
              type="submit"
              variant="primary"
              size="lg"
              fullWidth
              loading={isSubmitting}
              startIcon={<UserCheck size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} />}
            >
              {tAuth('verifyInvitation')}
            </AppButton>
          </Stack>
        </form>
      )}

      {showDevPresets ? (
        <Stack gap="2" pt="2" borderTopWidth="1px" borderColor="border.default">
          <Text textStyle="caption" color="fg.muted">
            Demo Invitation Codes (Dev QA Only):
          </Text>
          <HStack gap="1.5" flexWrap="wrap">
            {MOCK_INVITATIONS.map((inv) => (
              <AppButton
                key={inv.code}
                size="sm"
                variant="outline"
                onClick={() => setValue('code', inv.code, { shouldValidate: true })}
              >
                {inv.code}
              </AppButton>
            ))}
          </HStack>
        </Stack>
      ) : null}
    </Stack>
  );
}
