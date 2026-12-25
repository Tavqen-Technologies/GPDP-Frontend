import { zodResolver } from '@hookform/resolvers/zod';
import { Badge, HStack, Stack, Text } from '@chakra-ui/react';
import { LuArrowLeft, LuCircleCheck, LuUserCheck } from 'react-icons/lu';
import { useNavigate } from 'react-router-dom';
import { useLocale, useTranslations } from '@/i18n/I18nContext';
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
  const navigate = useNavigate();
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
        navigate(ROUTES.AUTH.ACCESS_PENDING);
        return;
      }

      if (payload.status === 'DENIED') {
        navigate(ROUTES.ACCESS_DENIED);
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
    navigate(getRoleDashboard(verifiedUser.role));
  };

  const showDevPresets = process.env.NODE_ENV !== 'production' && !environment.isProduction;

  return (
    <Stack gap="4">
      <HStack justifyContent="space-between" alignItems="center">
        <Text textStyle="heading4">{tAuth('invitationTitle')}</Text>
        <AppButton
          size="sm"
          variant="ghost"
          startIcon={<LuArrowLeft size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} />}
          onClick={() => navigate(ROUTES.AUTH.LOGIN)}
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
              <LuCircleCheck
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
              startIcon={<LuUserCheck size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} />}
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
