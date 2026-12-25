import { zodResolver } from '@hookform/resolvers/zod';
import { Box, Flex, HStack, Stack, Text } from '@chakra-ui/react';
import { LuArrowLeft, LuCircleCheck, LuClock, LuShieldAlert } from 'react-icons/lu';
import { useNavigate } from 'react-router-dom';
import { useLocale, useTranslations } from '@/i18n/I18nContext';
import { type ReactNode, useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';
import { FontSizeControl, LanguageSwitcher, SkipToContent } from '@/components/accessibility';
import { BaseCard } from '@/components/cards/base-card';
import { ResponsiveContainer } from '@/components/common/responsive-container';
import { OTPInput } from '@/components/ui/otp-input';
import { AppButton, AppLinkButton } from '@/components/ui/button';
import { APP_CONFIG } from '@/config/app.config';
import { ROUTES } from '@/config/routes.config';
import { DEMO_VALID_OTP, MOCK_ROLE_ACCOUNTS } from '@/mocks/data/mock-db';
import { verifyOtpSchema } from '@/schemas';
import { useAuthStore } from '@/store';
import { AUTH_HEADER_GRADIENT_STYLE, ICON_STROKE_WIDTH, JIVNARA_SHADOWS } from '@/theme';
import { type AppLocale, USER_ROLES } from '@/types';
import { BrandMark } from '@/components/layouts/shared/LayoutControls';
import { GPDPBrandLoader } from '@/components/common/GPDPBrandLoader';
import { SarpanchAlertStrip } from './SarpanchPrimitives';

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
      bg="#FFFFFF"
      data-portal="sarpanch"
      style={AUTH_HEADER_GRADIENT_STYLE}
    >
      <SkipToContent targetId="main-content" />

      {/* Clean White Header */}
      <Box as="header" bg="#FFFFFF" borderBottomWidth="1px" borderColor="#E6EDF4">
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
            <Text fontSize="0.8125rem" fontWeight="600" color="#075A95">
              GPDP / {breadcrumbLabel}
            </Text>
            <Text
              as="h1"
              fontSize={{ base: '1.5rem', md: '1.875rem' }}
              fontWeight="700"
              color="#191D20"
              lineHeight="1.35"
            >
              {title}
            </Text>
            <Text fontSize="0.9375rem" color="#344553">
              {subtitle}
            </Text>
          </Stack>

          <Box
            bg="#FFFFFF"
            borderWidth="1px"
            borderColor="#E6EDF4"
            borderRadius="18px"
            boxShadow={JIVNARA_SHADOWS.cardAndKpi}
            p={{ base: 5, md: 7 }}
          >
            {children}
          </Box>
        </Box>
      </Flex>

      <Box
        as="footer"
        borderTopWidth="1px"
        borderColor="#E6EDF4"
        bg="#F6FAFD"
        py="3.5"
      >
        <ResponsiveContainer py={0}>
          <Flex justifyContent="space-between" alignItems="center" gap="2" flexWrap="wrap">
            <Text fontSize="0.8125rem" fontWeight="600" color="#191D20">
              © {currentYear} GPDP | {locale === 'hi' ? 'सरपंच पोर्टल' : 'Sarpanch Portal'}
            </Text>
            <Text fontSize="0.8125rem" color="#344553">
              Developed by{' '}
              <Box asChild color="#075A95" fontWeight="700">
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
 * Role-root redirect guard at /sarpanch:
 * Removes duplicate role login form; unauthenticated users redirect to /login,
 * authenticated Sarpanch redirects to /sarpanch/dashboard, mismatched roles to /unauthorized.
 */
export function SarpanchLoginView() {
  const navigate = useNavigate();
  const status = useAuthStore((state) => state.status);
  const authInitialized = useAuthStore((state) => state.authInitialized);
  const activeRole = useAuthStore((state) => state.activeRole);

  useEffect(() => {
    if (!authInitialized) return;
    if (status === 'authenticated' && activeRole) {
      if (activeRole === USER_ROLES.SARPANCH) {
        navigate(ROUTES.SARPANCH.DASHBOARD, { replace: true });
      } else {
        navigate(ROUTES.UNAUTHORIZED, { replace: true });
      }
      return;
    }
    navigate(ROUTES.AUTH.LOGIN, { replace: true });
  }, [activeRole, authInitialized, navigate, status]);

  return <GPDPBrandLoader fullScreen />;
}

/**
 * Appointment Verification & Role Selection (/sarpanch/select-role — PDF Pages 20 & 42).
 */
export function SarpanchSelectRoleView() {
  const navigate = useNavigate();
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
        <Text fontSize="1.125rem" fontWeight="700" color="#191D20">
          {locale === 'hi' ? 'आपकी पंचायत' : 'Your Panchayat'}
        </Text>

        <SarpanchAlertStrip tone="info">
          {locale === 'hi'
            ? `${village.name[locale]} में आपकी नियुक्ति सत्यापित है।`
            : `Your appointment at ${village.name[locale]} is verified.`}
        </SarpanchAlertStrip>

        <BaseCard>
          <Stack gap="1">
            <Text fontSize="0.8125rem" fontWeight="600" color="#566779">
              {locale === 'hi' ? 'अधिकृत भूमिका' : 'Authorized Role'}
            </Text>
            <HStack justifyContent="space-between" alignItems="center">
              <Text fontSize="1rem" fontWeight="700" color="#191D20">
                {locale === 'hi' ? 'सरपंच • चयनित' : 'Sarpanch • Selected'}
              </Text>
              <LuCircleCheck size={18} color="#075A95" strokeWidth={ICON_STROKE_WIDTH} />
            </HStack>
          </Stack>
        </BaseCard>

        <Text fontSize="0.8125rem" color="#566779">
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
              navigate(ROUTES.SARPANCH.DASHBOARD);
            }}
          >
            {locale === 'hi' ? 'डैशबोर्ड खोलें' : 'Open Dashboard'}
          </AppButton>
          <AppButton
            variant="outline"
            onClick={() => {
              logout();
              navigate(ROUTES.SARPANCH.ROOT);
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
  const navigate = useNavigate();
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
          <LuClock size={18} color="#924400" strokeWidth={ICON_STROKE_WIDTH} />
          <Text fontSize="1.125rem" fontWeight="700" color="#191D20">
            {locale === 'hi' ? 'सत्यापन लंबित' : 'Verification Pending'}
          </Text>
        </HStack>

        <SarpanchAlertStrip tone="warning">
          {locale === 'hi'
            ? 'पुष्टि होने तक डैशबोर्ड उपलब्ध नहीं होगा।'
            : 'Dashboard access will unlock once verification is confirmed.'}
        </SarpanchAlertStrip>

        <Box p="3.5" borderRadius="14px" bg="#F6FAFD" borderWidth="1px" borderColor="#E6EDF4">
          <Text fontSize="0.8125rem" fontWeight="600" color="#566779" mb="1">
            {locale === 'hi' ? 'समीक्षा का कारण' : 'Review Reason'}
          </Text>
          <Text fontSize="0.9375rem" color="#191D20">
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
          <AppButton variant="outline" onClick={() => navigate(ROUTES.SARPANCH.ROOT)}>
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
        <HStack gap="2" color="#AE1633">
          <LuShieldAlert size={20} strokeWidth={ICON_STROKE_WIDTH} />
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
  const navigate = useNavigate();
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
    navigate(ROUTES.SARPANCH.DASHBOARD);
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
            startIcon={<LuArrowLeft size={15} strokeWidth={ICON_STROKE_WIDTH} />}
          >
            {locale === 'hi' ? 'सरपंच लॉगिन पर लौटें' : 'Back to Sarpanch Sign-In'}
          </AppLinkButton>
        </Box>
      </Stack>
    </SarpanchAuthShell>
  );
}
