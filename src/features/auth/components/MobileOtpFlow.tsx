'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Box, HStack, Stack, Text } from '@chakra-ui/react';
import { ArrowLeft, KeyRound, Send } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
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
import { getRoleDashboard } from '@/utils/permissions';
import { authService } from '../services/auth.service';

type MobileFormValues = z.infer<typeof loginMobileSchema>;

export interface MobileOtpFlowProps {
  flow: 'CITIZEN' | 'BUSINESS';
  initialMobile?: string;
  onBackToSelection?: () => void;
}

export function MobileOtpFlow({
  flow,
  initialMobile = '',
  onBackToSelection,
}: MobileOtpFlowProps) {
  const router = useRouter();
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
    if (countdown <= 0) {
      return;
    }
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
      const response = await authService.sendOtp({ mobile: targetMobile, flow });
      setMobile(targetMobile);
      setMaskedMobile(response.data.maskedMobile);
      setOtp('');
      setCountdown(30);
      setStep('OTP');
    } catch (error) {
      if (error instanceof AppApiError) {
        setServerError(t(error.messageKey));
      } else {
        setServerError(t('errors.genericDescription'));
      }
    } finally {
      setIsSending(false);
    }
  };

  const handleMobileSubmit = async (values: MobileFormValues) => {
    await sendOtpRequest(values.mobile);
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
      const response = await authService.verifyOtp({ mobile, otp, flow });
      const { user, isNewUser } = response.data;
      mockLogin({ user });

      if (isNewUser || !user.isProfileComplete) {
        router.push(ROUTES.AUTH.COMPLETE_PROFILE);
      } else {
        router.push(getRoleDashboard(user.role));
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
      <HStack justifyContent="space-between" alignItems="center">
        <Text textStyle="heading4">
          {flow === 'BUSINESS' ? tAuth('businessLogin') : tAuth('citizenLogin')}
        </Text>
        {onBackToSelection ? (
          <AppButton
            size="sm"
            variant="ghost"
            startIcon={<ArrowLeft size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} />}
            onClick={onBackToSelection}
          >
            {t('common.back')}
          </AppButton>
        ) : null}
      </HStack>

      <AppAlert status="info" title={t('common.demoBadge')} description={tAuth('mockOtpNotice')} />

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
              startIcon={<Send size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} />}
            >
              {tAuth('sendOtp')}
            </AppButton>
          </Stack>
        </form>
      ) : (
        <Stack gap="4">
          <Box p="3" borderRadius="md" bg="bg.muted">
            <Text textStyle="bodySmall" color="fg.muted">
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
            startIcon={<KeyRound size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} />}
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
              {countdown > 0
                ? tAuth('resendIn', { seconds: countdown })
                : tAuth('resendOtp')}
            </AppButton>
          </HStack>
        </Stack>
      )}
    </Stack>
  );
}
