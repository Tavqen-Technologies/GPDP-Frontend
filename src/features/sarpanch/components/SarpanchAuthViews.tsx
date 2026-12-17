'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Badge, Box, Flex, HStack, Stack, Text } from '@chakra-ui/react';
import { ArrowLeft, CheckCircle2, Clock, KeyRound, Send, ShieldAlert } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import { type ReactNode, useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';
import { FontSizeControl, LanguageSwitcher, SkipToContent } from '@/components/accessibility';
import { BaseCard } from '@/components/cards/base-card';
import { ResponsiveContainer } from '@/components/common/responsive-container';
import { OTPInput } from '@/components/ui/otp-input';
import { TextField } from '@/components/forms/text-field';
import { MobileNumberField } from '@/components/forms/mobile-number-field';
import { AppButton, AppLinkButton } from '@/components/ui/button';
import { APP_CONFIG } from '@/config/app.config';
import { environment } from '@/config/environment';
import { ROUTES } from '@/config/routes.config';
import { DEMO_VALID_OTP, MOCK_ROLE_ACCOUNTS } from '@/mocks/data/mock-db';
import { indianMobileSchema, invitationCodeSchema, verifyOtpSchema } from '@/schemas';
import { useAuthStore } from '@/store';
import { ICON_STROKE_WIDTH } from '@/theme';
import { type AppLocale, USER_ROLES } from '@/types';
import { BrandMark } from '@/components/layouts/shared/LayoutControls';
import { SarpanchAlertStrip } from './SarpanchPrimitives';

const sarpanchSignInSchema = z.object({
  invitationCode: invitationCodeSchema.shape.code,
  mobile: indianMobileSchema,
  otp: verifyOtpSchema.shape.otp,
});

type SarpanchSignInValues = z.infer<typeof sarpanchSignInSchema>;

/**
 * Shared Authentication Shell for /sarpanch, /sarpanch/verify-otp,
 * /sarpanch/select-role, /sarpanch/pending-verification, and /sarpanch/access-denied.
 * No sidebar is rendered on auth pages.
 */
export function SarpanchAuthShell({
  breadcrumbLabel,
  title,
  subtitle,
  children,
}: {
  breadcrumbLabel: string;
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  const locale = useLocale() as AppLocale;
  const tApp = useTranslations('app');
  const currentYear = new Date().getFullYear();

  return (
    <Flex
      minH="100vh"
      direction="column"
      data-portal="sarpanch"
      style={{
        background:
          'radial-gradient(ellipse at 10% 15%, #CDEFFF 0%, transparent 55%), radial-gradient(ellipse at 90% 15%, #E5D8FF 0%, transparent 55%), linear-gradient(120deg, #DDF3FF, #E8EAFF, #F1E8FF)',
      }}
    >
      <SkipToContent targetId="main-content" />

      {/* Clean White Header */}
      <Box as="header" bg="#FFFFFF" borderBottomWidth="1px" borderColor="#E4EAF5">
        <ResponsiveContainer py={0}>
          <Flex
            minH="66px"
            alignItems="center"
            justifyContent="space-between"
            gap="3"
            flexWrap="wrap"
          >
            <BrandMark
              title={tApp('name')}
              shortTitle={tApp('shortName')}
              subtitle={locale === 'hi' ? 'सरपंच पोर्टल' : 'Sarpanch Portal'}
              href={ROUTES.HOME}
              compact
            />
            <HStack gap="2">
              <Box display={{ base: 'none', sm: 'block' }}>
                <FontSizeControl size="sm" />
              </Box>
              <LanguageSwitcher size="sm" showIcon={false} shortLabels />
            </HStack>
          </Flex>
        </ResponsiveContainer>
      </Box>

      {/* Main Centered Form Card */}
      <Flex
        as="main"
        id="main-content"
        tabIndex={-1}
        flex="1"
        alignItems="center"
        justifyContent="center"
        py={{ base: 6, md: 10 }}
        px={{ base: 4, md: 6 }}
      >
        <Box w="full" maxW="520px">
          <Stack gap="1.5" mb="5">
            <Text fontSize="0.8125rem" fontWeight="600" color="#2855AB">
              GPDP / {breadcrumbLabel}
            </Text>
            <Text
              as="h1"
              fontSize={{ base: '1.5rem', md: '1.875rem' }}
              fontWeight="700"
              color="#27364D"
              lineHeight="1.35"
            >
              {title}
            </Text>
            <Text fontSize="0.9375rem" color="#475569">
              {subtitle}
            </Text>
          </Stack>

          <Box
            bg="#FFFFFF"
            borderWidth="1px"
            borderColor="#E4EAF5"
            borderRadius="16px"
            boxShadow="0 6px 24px rgba(71, 102, 158, 0.10)"
            p={{ base: 5, md: 7 }}
          >
            {children}
          </Box>
        </Box>
      </Flex>

      {/* Light Lavender Footer */}
      <Box
        as="footer"
        borderTopWidth="1px"
        borderColor="#CBD8EF"
        style={{
          background: 'linear-gradient(120deg, #E6F2FF 0%, #EEF0FF 50%, #F2EAFF 100%)',
        }}
        py="3.5"
      >
        <ResponsiveContainer py={0}>
          <Flex justifyContent="space-between" alignItems="center" gap="2" flexWrap="wrap">
            <Text fontSize="0.8125rem" fontWeight="600" color="#27364D">
              © {currentYear} GPDP | {locale === 'hi' ? 'सरपंच पोर्टल' : 'Sarpanch Portal'}
            </Text>
            <Text fontSize="0.8125rem" color="#475569">
              Developed by{' '}
              <Box asChild color="#2855AB" fontWeight="700">
                <a href={APP_CONFIG.vendorUrl} target="_blank" rel="noopener noreferrer">
                  {APP_CONFIG.vendor}
                </a>
              </Box>
            </Text>
          </Flex>
        </ResponsiveContainer>
      </Box>
    </Flex>
  );
}

/**
 * Sarpanch Official Sign-In Page (/sarpanch — PDF Pages 19 & 41).
 */
export function SarpanchLoginView() {
  const router = useRouter();
  const locale = useLocale() as AppLocale;
  const t = useTranslations();
  const status = useAuthStore((state) => state.status);
  const activeRole = useAuthStore((state) => state.activeRole);
  const mockLogin = useAuthStore((state) => state.mockLogin);
  const village = APP_CONFIG.activeVillage;

  const [otpResentMsg, setOtpResentMsg] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [sessionExpiredNotice] = useState(() => {
    if (typeof window === 'undefined') return false;
    const sp = new URLSearchParams(window.location.search);
    return sp.get('reason') === 'session_expired' || sp.get('expired') === 'true';
  });

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = window.setInterval(() => {
      setResendCooldown((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [resendCooldown]);

  useEffect(() => {
    if (status === 'authenticated' && activeRole === USER_ROLES.SARPANCH) {
      router.replace(ROUTES.SARPANCH.DASHBOARD);
    }
  }, [activeRole, router, status]);

  const {
    register,
    control,
    setValue,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SarpanchSignInValues>({
    resolver: zodResolver(sarpanchSignInSchema),
    defaultValues: {
      invitationCode: 'INV-SARPANCH-2026',
      mobile: '9876542201',
      otp: '',
    },
  });

  const handleVerifySignIn = (values: SarpanchSignInValues) => {
    setAuthError(null);
    const code = values.invitationCode.trim().toUpperCase();
    if (code === 'INV-PENDING-2026') {
      router.push(ROUTES.SARPANCH.PENDING_VERIFICATION);
      return;
    }
    if (code === 'INV-DENIED-2026') {
      router.push(ROUTES.SARPANCH.ACCESS_DENIED);
      return;
    }
    if (code !== 'INV-SARPANCH-2026' && code !== 'INV-2026-041') {
      setAuthError(
        locale === 'hi'
          ? 'अमान्य आमंत्रण क्रमांक। कृपया INV-SARPANCH-2026 दर्ज करें।'
          : 'Invalid invitation code. Use INV-SARPANCH-2026.',
      );
      return;
    }
    if (values.otp !== DEMO_VALID_OTP) {
      setAuthError(
        locale === 'hi'
          ? 'अमान्य सत्यापन कोड। परीक्षण कोड 123456 उपयोग करें।'
          : 'Invalid verification code. Use 123456.',
      );
      return;
    }

    mockLogin({
      user: MOCK_ROLE_ACCOUNTS[USER_ROLES.SARPANCH],
      role: USER_ROLES.SARPANCH,
    });
    router.push(ROUTES.SARPANCH.DASHBOARD);
  };

  const handleDevDemoLogin = () => {
    mockLogin({
      user: MOCK_ROLE_ACCOUNTS[USER_ROLES.SARPANCH],
      role: USER_ROLES.SARPANCH,
    });
    router.push(ROUTES.SARPANCH.DASHBOARD);
  };

  const showDevPreset = process.env.NODE_ENV !== 'production' && !environment.isProduction;

  return (
    <SarpanchAuthShell
      breadcrumbLabel={locale === 'hi' ? 'अधिकारी प्रवेश' : 'Official Entry'}
      title={locale === 'hi' ? 'अधिकारी लॉगिन' : 'Official Sign-In'}
      subtitle={
        locale === 'hi'
          ? 'आमंत्रण के साथ पंजीकृत खाते से प्रवेश करें।'
          : 'Sign in with your verified appointment invitation and registered mobile.'
      }
    >
      <Stack gap="4">
        <Text fontSize="1.125rem" fontWeight="700" color="#27364D">
          {locale === 'hi' ? 'अपना आमंत्रण जाँचें' : 'Verify Your Appointment'}
        </Text>

        <SarpanchAlertStrip tone="info">
          {village.name[locale]} • {village.district[locale]} • {village.state[locale]}
        </SarpanchAlertStrip>

        {sessionExpiredNotice ? (
          <SarpanchAlertStrip tone="warning">
            {locale === 'hi'
              ? 'आपका पिछला सत्र समाप्त हो गया है। कृपया पुनः सत्यापन कर प्रवेश करें।'
              : 'Your previous session expired. Please verify and sign in again.'}
          </SarpanchAlertStrip>
        ) : null}

        {authError ? <SarpanchAlertStrip tone="danger">{authError}</SarpanchAlertStrip> : null}
        {otpResentMsg ? <SarpanchAlertStrip tone="info">{otpResentMsg}</SarpanchAlertStrip> : null}

        <form onSubmit={handleSubmit(handleVerifySignIn)} noValidate>
          <Stack gap="4">
            <TextField
              label={locale === 'hi' ? 'आमंत्रण क्रमांक' : 'Invitation Number'}
              placeholder="INV-SARPANCH-2026"
              required
              error={errors.invitationCode?.message ? t(errors.invitationCode.message) : undefined}
              {...register('invitationCode')}
            />

            <MobileNumberField
              label={locale === 'hi' ? 'पंजीकृत मोबाइल नंबर' : 'Registered Mobile Number'}
              placeholder="9876542201"
              required
              error={errors.mobile?.message ? t(errors.mobile.message) : undefined}
              {...register('mobile')}
            />

            <Controller
              control={control}
              name="otp"
              render={({ field }) => (
                <OTPInput
                  label={locale === 'hi' ? 'सत्यापन कोड' : 'Verification Code (OTP)'}
                  helperText={locale === 'hi' ? 'परीक्षण कोड: 123456' : 'Test OTP: 123456'}
                  value={field.value}
                  onChange={field.onChange}
                  error={errors.otp?.message ? t(errors.otp.message) : undefined}
                />
              )}
            />

            <HStack gap="3" flexWrap="wrap">
              <AppButton
                type="submit"
                variant="primary"
                loading={isSubmitting}
                startIcon={<KeyRound size={16} strokeWidth={ICON_STROKE_WIDTH} />}
              >
                {locale === 'hi' ? 'सत्यापित करें' : 'Verify & Sign In'}
              </AppButton>

              <AppButton
                type="button"
                variant="outline"
                disabled={resendCooldown > 0}
                startIcon={<Send size={15} strokeWidth={ICON_STROKE_WIDTH} />}
                onClick={() => {
                  setValue('otp', DEMO_VALID_OTP, { shouldValidate: true });
                  setResendCooldown(30);
                  setOtpResentMsg(
                    locale === 'hi'
                      ? 'सत्यापन कोड पुनः भेजा गया है (कोड: 123456)।'
                      : 'Verification code resent (OTP: 123456).',
                  );
                }}
              >
                {resendCooldown > 0
                  ? locale === 'hi'
                    ? `पुनः भेजें (${resendCooldown}s)`
                    : `Resend (${resendCooldown}s)`
                  : locale === 'hi'
                    ? 'कोड फिर भेजें'
                    : 'Resend Code'}
              </AppButton>
            </HStack>
          </Stack>
        </form>

        <Text fontSize="0.8125rem" color="#58677D">
          {locale === 'hi'
            ? 'मोबाइल नंबर बदल गया है? पंचायत कार्यालय से संपर्क करें।'
            : 'Changed mobile number? Contact the Gram Panchayat office.'}
        </Text>

        {showDevPreset ? (
          <Box p="3" borderRadius="12px" bg="#F1F5FF" borderWidth="1px" borderColor="#CBD8EF">
            <Stack gap="2">
              <Flex alignItems="center" justifyContent="space-between" gap="2" flexWrap="wrap">
                <Badge bg="#E3EDFF" color="#2855AB" size="sm" borderRadius="full">
                  {locale === 'hi' ? 'त्वरित प्रवेश (विकास मोड)' : 'Quick Sign-In (Dev Mode)'}
                </Badge>
                <AppButton size="sm" variant="secondary" onClick={handleDevDemoLogin}>
                  {locale === 'hi' ? 'सीधा सरपंच डैशबोर्ड खोलें' : 'Open Sarpanch Dashboard'}
                </AppButton>
              </Flex>
              <HStack gap="3" flexWrap="wrap" fontSize="0.75rem" color="#475569">
                <Link href={ROUTES.SARPANCH.SELECT_ROLE}>
                  {locale === 'hi' ? 'नियुक्ति पुष्टि देखें' : 'Role Selection View'}
                </Link>
                <Link href={ROUTES.SARPANCH.PENDING_VERIFICATION}>
                  {locale === 'hi' ? 'लंबित सत्यापन दृश्य' : 'Pending View'}
                </Link>
              </HStack>
            </Stack>
          </Box>
        ) : null}

        <Box pt="1">
          <AppLinkButton
            href={ROUTES.HOME}
            variant="ghost"
            size="sm"
            startIcon={<ArrowLeft size={15} strokeWidth={ICON_STROKE_WIDTH} />}
          >
            {locale === 'hi' ? 'नागरिक पोर्टल पर लौटें' : 'Back to Citizen Portal'}
          </AppLinkButton>
        </Box>
      </Stack>
    </SarpanchAuthShell>
  );
}

/**
 * Appointment Verification & Role Selection (/sarpanch/select-role — PDF Pages 20 & 42).
 */
export function SarpanchSelectRoleView() {
  const router = useRouter();
  const locale = useLocale() as AppLocale;
  const mockLogin = useAuthStore((state) => state.mockLogin);
  const logout = useAuthStore((state) => state.logout);
  const village = APP_CONFIG.activeVillage;

  return (
    <SarpanchAuthShell
      breadcrumbLabel={locale === 'hi' ? 'अधिकारी प्रवेश' : 'Official Entry'}
      title={locale === 'hi' ? 'नियुक्ति की पुष्टि' : 'Appointment Confirmation'}
      subtitle={
        locale === 'hi'
          ? 'कमला देवी उइके • अधिकारी क्रमांक GP-04-026'
          : 'Kamla Devi Uikey • Officer Code GP-04-026'
      }
    >
      <Stack gap="4">
        <Text fontSize="1.125rem" fontWeight="700" color="#27364D">
          {locale === 'hi' ? 'आपकी पंचायत' : 'Your Panchayat'}
        </Text>

        <SarpanchAlertStrip tone="info">
          {locale === 'hi'
            ? `${village.name[locale]} में आपकी नियुक्ति सत्यापित है।`
            : `Your appointment at ${village.name[locale]} is verified.`}
        </SarpanchAlertStrip>

        <BaseCard>
          <Stack gap="1">
            <Text fontSize="0.8125rem" fontWeight="600" color="#58677D">
              {locale === 'hi' ? 'अधिकृत भूमिका' : 'Authorized Role'}
            </Text>
            <HStack justifyContent="space-between" alignItems="center">
              <Text fontSize="1rem" fontWeight="700" color="#27364D">
                {locale === 'hi' ? 'सरपंच • चयनित' : 'Sarpanch • Selected'}
              </Text>
              <CheckCircle2 size={18} color="#3768C9" strokeWidth={ICON_STROKE_WIDTH} />
            </HStack>
          </Stack>
        </BaseCard>

        <Text fontSize="0.8125rem" color="#58677D">
          {locale === 'hi'
            ? 'एक से अधिक भूमिकाएँ मिलने पर केवल अधिकृत भूमिकाएँ यहाँ दिखेंगी।'
            : 'If multiple official roles are assigned, only authorized roles appear here.'}
        </Text>

        <HStack gap="3">
          <AppButton
            variant="primary"
            onClick={() => {
              mockLogin({
                user: MOCK_ROLE_ACCOUNTS[USER_ROLES.SARPANCH],
                role: USER_ROLES.SARPANCH,
              });
              router.push(ROUTES.SARPANCH.DASHBOARD);
            }}
          >
            {locale === 'hi' ? 'डैशबोर्ड खोलें' : 'Open Dashboard'}
          </AppButton>
          <AppButton
            variant="outline"
            onClick={() => {
              logout();
              router.push(ROUTES.SARPANCH.ROOT);
            }}
          >
            {locale === 'hi' ? 'लॉगआउट' : 'Logout'}
          </AppButton>
        </HStack>
      </Stack>
    </SarpanchAuthShell>
  );
}

/**
 * Pending Verification View (/sarpanch/pending-verification — PDF Pages 21 & 43).
 */
export function SarpanchPendingView() {
  const router = useRouter();
  const locale = useLocale() as AppLocale;
  const [reviewSent, setReviewSent] = useState(false);

  return (
    <SarpanchAuthShell
      breadcrumbLabel={locale === 'hi' ? 'अधिकारी प्रवेश' : 'Official Entry'}
      title={locale === 'hi' ? 'नियुक्ति की जाँच बाकी है' : 'Appointment Review Pending'}
      subtitle={
        locale === 'hi'
          ? 'आमंत्रण INV-SARPANCH-2026 • वैकल्पिक स्थिति'
          : 'Invitation INV-SARPANCH-2026 • Status Overview'
      }
    >
      <Stack gap="4">
        <HStack gap="2">
          <Clock size={18} color="#B45309" strokeWidth={ICON_STROKE_WIDTH} />
          <Text fontSize="1.125rem" fontWeight="700" color="#27364D">
            {locale === 'hi' ? 'सत्यापन लंबित' : 'Verification Pending'}
          </Text>
        </HStack>

        <SarpanchAlertStrip tone="warning">
          {locale === 'hi'
            ? 'पुष्टि होने तक डैशबोर्ड उपलब्ध नहीं होगा।'
            : 'Dashboard access will unlock once verification is confirmed.'}
        </SarpanchAlertStrip>

        <Box p="3.5" borderRadius="12px" bg="#F6F8FC" borderWidth="1px" borderColor="#E4EAF5">
          <Text fontSize="0.8125rem" fontWeight="600" color="#58677D" mb="1">
            {locale === 'hi' ? 'समीक्षा का कारण' : 'Review Reason'}
          </Text>
          <Text fontSize="0.9375rem" color="#27364D">
            {locale === 'hi'
              ? 'आमंत्रण और नियुक्ति के विवरण की जाँच करें।'
              : 'Verify invitation and appointment details with Panchayat administration.'}
          </Text>
        </Box>

        {reviewSent ? (
          <SarpanchAlertStrip tone="info">
            {locale === 'hi'
              ? 'सत्यापन समीक्षा अनुरोध दर्ज किया गया है।'
              : 'Verification review request has been logged.'}
          </SarpanchAlertStrip>
        ) : null}

        <HStack gap="3" flexWrap="wrap">
          <AppButton variant="primary" onClick={() => setReviewSent(true)}>
            {locale === 'hi' ? 'समीक्षा माँगें' : 'Request Review'}
          </AppButton>
          <AppButton variant="outline" onClick={() => router.push(ROUTES.SARPANCH.ROOT)}>
            {locale === 'hi' ? 'लॉगिन पर लौटें' : 'Return to Login'}
          </AppButton>
        </HStack>
      </Stack>
    </SarpanchAuthShell>
  );
}

/**
 * Sarpanch Access Denied View (/sarpanch/access-denied).
 */
export function SarpanchAccessDeniedView() {
  const locale = useLocale() as AppLocale;

  return (
    <SarpanchAuthShell
      breadcrumbLabel={locale === 'hi' ? 'पहुंच अस्वीकृत' : 'Access Denied'}
      title={locale === 'hi' ? 'सरपंच पोर्टल पहुंच प्रतिबंधित' : 'Sarpanch Portal Access Restricted'}
      subtitle={
        locale === 'hi'
          ? 'यह कार्यक्षेत्र केवल सत्यापित सरपंच भूमिका के लिए है।'
          : 'This workspace is reserved exclusively for verified Sarpanch accounts.'
      }
    >
      <Stack gap="4">
        <HStack gap="2" color="#B91C1C">
          <ShieldAlert size={20} strokeWidth={ICON_STROKE_WIDTH} />
          <Text fontWeight="700">{locale === 'hi' ? 'पहुंच अस्वीकृत' : 'Access Denied'}</Text>
        </HStack>
        <SarpanchAlertStrip tone="danger">
          {locale === 'hi'
            ? 'कृपया अधिकृत सरपंच आमंत्रण क्रमांक से लॉगिन करें अथवा नागरिक पोर्टल पर लौटें।'
            : 'Please sign in with an authorized Sarpanch invitation or return to the Citizen Portal.'}
        </SarpanchAlertStrip>
        <HStack gap="3" flexWrap="wrap">
          <AppLinkButton href={ROUTES.SARPANCH.ROOT} variant="primary">
            {locale === 'hi' ? 'सरपंच लॉगिन' : 'Sarpanch Login'}
          </AppLinkButton>
          <AppLinkButton href={ROUTES.HOME} variant="outline">
            {locale === 'hi' ? 'नागरिक पोर्टल' : 'Citizen Portal'}
          </AppLinkButton>
        </HStack>
      </Stack>
    </SarpanchAuthShell>
  );
}

const sarpanchOtpOnlySchema = z.object({
  otp: verifyOtpSchema.shape.otp,
});

/**
 * Standalone Sarpanch OTP Verification View (/sarpanch/verify-otp).
 */
export function SarpanchVerifyOtpView() {
  const router = useRouter();
  const locale = useLocale() as AppLocale;
  const mockLogin = useAuthStore((state) => state.mockLogin);
  const [authError, setAuthError] = useState<string | null>(null);
  const [resentMsg, setResentMsg] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<{ otp: string }>({
    resolver: zodResolver(sarpanchOtpOnlySchema),
    defaultValues: { otp: '' },
  });

  const onSubmit = (values: { otp: string }) => {
    setAuthError(null);
    if (values.otp !== DEMO_VALID_OTP) {
      setAuthError(
        locale === 'hi'
          ? 'अमान्य सत्यापन कोड। परीक्षण कोड 123456 उपयोग करें।'
          : 'Invalid verification code. Use 123456.',
      );
      return;
    }
    mockLogin({
      user: MOCK_ROLE_ACCOUNTS[USER_ROLES.SARPANCH],
      role: USER_ROLES.SARPANCH,
    });
    router.push(ROUTES.SARPANCH.DASHBOARD);
  };

  return (
    <SarpanchAuthShell
      breadcrumbLabel={locale === 'hi' ? 'सत्यापन कोड' : 'Verify Code'}
      title={locale === 'hi' ? 'ओटीपी सत्यापन' : 'OTP Verification'}
      subtitle={
        locale === 'hi'
          ? 'पंजीकृत मोबाइल नंबर पर प्राप्त 6 अंकों का कोड दर्ज करें।'
          : 'Enter the 6-digit verification code sent to your registered mobile.'
      }
    >
      <Stack gap="4">
        {authError ? <SarpanchAlertStrip tone="danger">{authError}</SarpanchAlertStrip> : null}
        {resentMsg ? <SarpanchAlertStrip tone="info">{resentMsg}</SarpanchAlertStrip> : null}

        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <Stack gap="4">
            <Controller
              name="otp"
              control={control}
              render={({ field }) => (
                <OTPInput
                  label={locale === 'hi' ? 'सत्यापन कोड (6 अंक)' : 'Verification Code (6 digits)'}
                  value={field.value}
                  onChange={field.onChange}
                  error={errors.otp?.message}
                  helperText={locale === 'hi' ? 'परीक्षण कोड: 123456' : 'Test code: 123456'}
                  required
                />
              )}
            />

            <HStack gap="3" flexWrap="wrap">
              <AppButton type="submit" variant="primary" loading={isSubmitting}>
                {locale === 'hi' ? 'सत्यापित करें और आगे बढ़ें' : 'Verify & Continue'}
              </AppButton>
              <AppButton
                type="button"
                variant="outline"
                onClick={() =>
                  setResentMsg(
                    locale === 'hi'
                      ? 'पंजीकृत मोबाइल नंबर पर नया कोड भेजा गया (123456)।'
                      : 'A new verification code was sent (123456).',
                  )
                }
              >
                {locale === 'hi' ? 'कोड फिर से भेजें' : 'Resend Code'}
              </AppButton>
            </HStack>
          </Stack>
        </form>

        <Box pt="1">
          <AppLinkButton
            href={ROUTES.SARPANCH.ROOT}
            variant="ghost"
            size="sm"
            startIcon={<ArrowLeft size={15} strokeWidth={ICON_STROKE_WIDTH} />}
          >
            {locale === 'hi' ? 'सरपंच लॉगिन पर लौटें' : 'Back to Sarpanch Sign-In'}
          </AppLinkButton>
        </Box>
      </Stack>
    </SarpanchAuthShell>
  );
}
