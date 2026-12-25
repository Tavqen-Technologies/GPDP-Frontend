import { zodResolver } from '@hookform/resolvers/zod';
import { Box, HStack, Stack, Text } from '@chakra-ui/react';
import { LuKeyRound, LuSend, LuUser } from 'react-icons/lu';
import { useNavigate } from 'react-router-dom';
import { useTranslations } from '@/i18n/I18nContext';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { AppAlert } from '@/components/feedback/alert';
import { MobileNumberField } from '@/components/forms/mobile-number-field';
import { AppButton } from '@/components/ui/button';
import { OTPInput } from '@/components/ui/otp-input';
import { ROUTES } from '@/config/routes.config';
import { loginMobileSchema } from '@/schemas';
import { AppApiError } from '@/services/api/errors';
import { useAuthStore } from '@/store';
import { ICON_SIZES, ICON_STROKE_WIDTH } from '@/theme';
import { sanitizeRedirectPath } from '@/utils/routes';
import { authService } from '../services/auth.service';

type MobileFormValues = z.infer<typeof loginMobileSchema>;

export function CitizenLoginFlow({
  initialMobile = '',
  embedded = false,
  onSuccess,
}: {
  initialMobile?: string;
  embedded?: boolean;
  onSuccess?: () => void;
}) {
  const navigate = useNavigate();
  const t = useTranslations();
  const tAuth = useTranslations('auth');
  const mockLogin = useAuthStore((state) => state.mockLogin);

  const [step, setStep] = useState<'MOBILE' | 'OTP'>(initialMobile ? 'OTP' : 'MOBILE');
  const [mobile, setMobile] = useState(initialMobile);
  const [maskedMobile, setMaskedMobile] = useState('');
  const [otp, setOtp] = useState('');
  const [otpError, setOtpError] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [countdown, setCountdown] = useState(initialMobile ? 30 : 0);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<MobileFormValues>({
    resolver: zodResolver(loginMobileSchema),
    defaultValues: { mobile: initialMobile },
  });

  useEffect(() => {
    if (countdown <= 0) return;
    const timer = window.setInterval(() => {
      setCountdown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [countdown]);

  const sendOtpRequest = async (targetMobile: string) => {
    setServerError(null);
    setOtpError(null);
    setIsSending(true);
    try {
      const response = await authService.sendOtp({ mobile: targetMobile });
      setMobile(targetMobile);
      setMaskedMobile(response.data.maskedMobile);
      setOtp('');
      setCountdown(30);
      setStep('OTP');
    } catch (error) {
      setServerError(
        error instanceof AppApiError ? t(error.messageKey) : t('errors.genericDescription'),
      );
    } finally {
      setIsSending(false);
    }
  };

  const handleMobileSubmit = async (values: MobileFormValues) => {
    await sendOtpRequest(values.mobile);
  };

  const getReturnTarget = () => {
    const rawRedirect =
      typeof window !== 'undefined'
        ? new URLSearchParams(window.location.search).get('redirect')
        : null;
    return sanitizeRedirectPath(rawRedirect, ROUTES.CITIZEN.DASHBOARD);
  };

  const handleVerifyOtp = async () => {
    if (!/^\d{6}$/.test(otp)) {
      setOtpError(t('validation.invalidOtp'));
      return;
    }

    setOtpError(null);
    setServerError(null);
    setIsVerifying(true);
    try {
      const response = await authService.verifyOtp({ mobile, otp });
      const { user, isNewUser, sessionId, expiresAt, redirectTo } = response.data;
      mockLogin({ user, role: user.role, sessionId, expiresAt });
      if (onSuccess) {
        onSuccess();
        return;
      }
      const rawRedirect =
        typeof window !== 'undefined'
          ? new URLSearchParams(window.location.search).get('redirect')
          : null;
      const returnTarget = rawRedirect
        ? getReturnTarget()
        : sanitizeRedirectPath(redirectTo, ROUTES.CITIZEN.DASHBOARD);
      if (isNewUser || !user.isProfileComplete) {
        const completeUrl =
          returnTarget !== ROUTES.CITIZEN.DASHBOARD
            ? `${ROUTES.AUTH.COMPLETE_PROFILE}?redirect=${encodeURIComponent(returnTarget)}`
            : ROUTES.AUTH.COMPLETE_PROFILE;
        navigate(completeUrl);
      } else {
        navigate(returnTarget, { replace: true });
      }
    } catch (error) {
      if (error instanceof AppApiError) {
        if (error.messageKey === 'auth.otpExpiredError') {
          setOtpError(tAuth('otpExpiredError'));
        } else if (error.code === 'VALIDATION_ERROR') {
          setOtpError(tAuth('invalidOtpError'));
        } else {
          setServerError(t(error.messageKey));
        }
      } else {
        setServerError(t('errors.genericDescription'));
      }
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <Stack gap="4">
      {!embedded ? (
        <HStack gap="2">
          <LuUser size={ICON_SIZES.md} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
          <Stack gap="0">
            <Text as="h1" textStyle="heading3">
              {tAuth('citizenLogin')}
            </Text>
            <Text textStyle="bodySmall" color="fg.muted">
              {tAuth('citizenLoginDesc')}
            </Text>
          </Stack>
        </HStack>
      ) : null}

      {serverError ? (
        <AppAlert status="error" title={t('errors.genericTitle')} description={serverError} />
      ) : null}

      {step === 'MOBILE' ? (
        <form onSubmit={handleSubmit(handleMobileSubmit)} noValidate>
          <Stack gap="4">
            <MobileNumberField
              label={tAuth('mobileLabel')}
              placeholder={tAuth('mobilePlaceholder')}
              required
              error={errors.mobile?.message ? t(errors.mobile.message) : undefined}
              {...register('mobile')}
            />
            <AppButton
              type="submit"
              variant="primary"
              size="lg"
              fullWidth
              loading={isSending}
              startIcon={<LuSend size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} />}
            >
              {tAuth('sendOtp')}
            </AppButton>
          </Stack>
        </form>
      ) : (
        <Stack gap="3.5">
          <Box
            p="2.5"
            borderRadius="12px"
            bg="#EBF2F9"
            borderWidth="1px"
            borderColor="#DCE5EE"
            textAlign="center"
          >
            <Text fontSize="xs" fontWeight="700" color="#0F3D6E">
              {tAuth('verifyOtpTitle')}
            </Text>
            <Text textStyle="bodySmall" color="#111827" fontWeight="semibold">
              {tAuth('mobileLabel')}: {maskedMobile || `******${mobile.slice(-4)}`}
            </Text>
          </Box>

          <OTPInput
            label={tAuth('otpLabel')}
            length={6}
            value={otp}
            onChange={(next) => {
              setOtp(next);
              if (otpError) setOtpError(null);
            }}
            error={otpError ?? undefined}
          />

          <AppButton
            variant="primary"
            size="lg"
            fullWidth
            loading={isVerifying}
            startIcon={<LuKeyRound size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} />}
            onClick={handleVerifyOtp}
          >
            {tAuth('verifyAndContinue')}
          </AppButton>

          <HStack justifyContent="space-between" flexWrap="wrap" gap="2">
            <AppButton
              size="sm"
              variant="ghost"
              onClick={() => {
                setStep('MOBILE');
                setOtp('');
                setOtpError(null);
              }}
            >
              {tAuth('changeMobile')}
            </AppButton>

            <AppButton
              size="sm"
              variant="outline"
              disabled={countdown > 0 || isSending}
              loading={isSending}
              onClick={() => sendOtpRequest(mobile)}
            >
              {countdown > 0 ? tAuth('resendIn', { seconds: countdown }) : tAuth('resendOtp')}
            </AppButton>
          </HStack>
        </Stack>
      )}
    </Stack>
  );
}
