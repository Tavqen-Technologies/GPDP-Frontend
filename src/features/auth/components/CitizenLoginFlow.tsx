'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Badge, Box, HStack, Stack, Text } from '@chakra-ui/react';
import { KeyRound, Send, User } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { AppAlert } from '@/components/feedback/alert';
import { MobileNumberField } from '@/components/forms/mobile-number-field';
import { AppButton } from '@/components/ui/button';
import { OTPInput } from '@/components/ui/otp-input';
import { environment } from '@/config/environment';
import { ROUTES } from '@/config/routes.config';
import { DEMO_PHONE_PRESETS, getMockDb } from '@/mocks/data/mock-db';
import { loginMobileSchema } from '@/schemas';
import { AppApiError } from '@/services/api/errors';
import { useAuthStore } from '@/store';
import { ICON_SIZES, ICON_STROKE_WIDTH } from '@/theme';
import { USER_ROLES } from '@/types';
import { sanitizeRedirectPath } from '@/utils/routes';
import { authService } from '../services/auth.service';

type MobileFormValues = z.infer<typeof loginMobileSchema>;

export function CitizenLoginFlow({ initialMobile = '' }: { initialMobile?: string }) {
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
    setValue,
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
    return sanitizeRedirectPath(rawRedirect, ROUTES.CITIZEN.ROOT);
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
      const { user, isNewUser } = response.data;
      mockLogin({ user });
      const returnTarget = getReturnTarget();
      if (isNewUser || !user.isProfileComplete) {
        const completeUrl =
          returnTarget !== ROUTES.CITIZEN.ROOT
            ? `${ROUTES.AUTH.COMPLETE_PROFILE}?redirect=${encodeURIComponent(returnTarget)}`
            : ROUTES.AUTH.COMPLETE_PROFILE;
        router.push(completeUrl);
      } else {
        router.push(returnTarget);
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

  const showDevQuickLogin = process.env.NODE_ENV !== 'production' && !environment.isProduction;

  const handleQuickDemoCitizen = () => {
    const db = getMockDb();
    const demoUser = db.users['usr-demo-citizen-001']!;
    db.activeUserId = demoUser.id;
    mockLogin({ user: demoUser, role: USER_ROLES.CITIZEN });
    router.push(getReturnTarget());
  };

  return (
    <Stack gap="4">
      <HStack gap="2">
        <User size={ICON_SIZES.md} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
        <Stack gap="0">
          <Text as="h1" textStyle="heading3">
            {tAuth('citizenLogin')}
          </Text>
          <Text textStyle="bodySmall" color="fg.muted">
            {tAuth('citizenLoginDesc')}
          </Text>
        </Stack>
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
              {countdown > 0 ? tAuth('resendIn', { seconds: countdown }) : tAuth('resendOtp')}
            </AppButton>
          </HStack>
        </Stack>
      )}

      {showDevQuickLogin ? (
        <Box
          mt="2"
          p="3.5"
          borderWidth="1px"
          borderStyle="dashed"
          borderColor="border.strong"
          borderRadius="lg"
          bg="bg.muted"
        >
          <Stack gap="2.5">
            <HStack justifyContent="space-between">
              <Text textStyle="caption" fontWeight="semibold">
                {tAuth('devQuickCitizenLogin')}
              </Text>
              <Badge bg="action.primary.subtle" color="action.primary" size="sm">
                {t('common.demoBadge')}
              </Badge>
            </HStack>
            <HStack gap="2" flexWrap="wrap">
              <AppButton size="sm" variant="secondary" onClick={handleQuickDemoCitizen}>
                {tAuth('demoAccountExisting')}
              </AppButton>
              <AppButton
                size="sm"
                variant="outline"
                onClick={() => {
                  setStep('MOBILE');
                  setValue('mobile', DEMO_PHONE_PRESETS.NEW_CITIZEN, { shouldValidate: true });
                }}
              >
                {tAuth('demoAccountNew')}
              </AppButton>
            </HStack>
          </Stack>
        </Box>
      ) : null}

      <Text textStyle="caption" color="fg.subtle">
        {tAuth('backendAuthDisclaimer')}
      </Text>
    </Stack>
  );
}
