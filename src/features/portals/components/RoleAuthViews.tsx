'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Badge, Box, Flex, HStack, Stack, Text } from '@chakra-ui/react';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  KeyRound,
  Send,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import { type ReactNode, Suspense, useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';
import { FontSizeControl, LanguageSwitcher, SkipToContent } from '@/components/accessibility';
import { BaseCard } from '@/components/cards/base-card';
import { ResponsiveContainer } from '@/components/common/responsive-container';
import { MobileNumberField } from '@/components/forms/mobile-number-field';
import { TextField } from '@/components/forms/text-field';
import { BrandMark } from '@/components/layouts/shared/LayoutControls';
import { AppButton, AppLinkButton } from '@/components/ui/button';
import { OTPInput } from '@/components/ui/otp-input';
import { APP_CONFIG } from '@/config/app.config';
import { environment } from '@/config/environment';
import { ROUTES } from '@/config/routes.config';
import { authService } from '@/features/auth';
import { DEMO_VALID_OTP, MOCK_ROLE_ACCOUNTS } from '@/mocks/data/mock-db';
import { indianMobileSchema, invitationCodeSchema, verifyOtpSchema } from '@/schemas';
import { useAuthStore } from '@/store';
import { ICON_STROKE_WIDTH } from '@/theme';
import type { AppLocale } from '@/types';
import { getPortalMetaBySlug } from '../role-metadata';
import type { PortalRoleSlug } from '../types';
import { PortalAlertStrip } from './PortalPrimitives';

const officialSignInSchema = z.object({
  invitationCode: invitationCodeSchema.shape.code,
  mobile: indianMobileSchema,
  otp: verifyOtpSchema.shape.otp,
});

const businessSignInSchema = z.object({
  mobile: indianMobileSchema,
  otp: verifyOtpSchema.shape.otp,
});

const adminSignInSchema = z.object({
  adminId: z.string().trim().min(3),
  passcode: z.string().trim().min(6),
});

export function RoleAuthShell({
  roleSlug,
  breadcrumbLabel,
  title,
  subtitle,
  children,
}: {
  roleSlug: PortalRoleSlug;
  breadcrumbLabel: string;
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  const locale = useLocale() as AppLocale;
  const tApp = useTranslations('app');
  const meta = getPortalMetaBySlug(roleSlug);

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

      <Box as="header" bg="#FFFFFF" borderBottomWidth="1px" borderColor="#E4EAF5">
        <ResponsiveContainer py={0}>
          <Flex minH="66px" alignItems="center" justifyContent="space-between" gap="3" flexWrap="wrap">
            <BrandMark
              title={tApp('name')}
              shortTitle={tApp('shortName')}
              subtitle={meta.portalName[locale]}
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

      <Flex as="main" id="main-content" flex="1" alignItems="center" justifyContent="center" px="4" py={{ base: '6', md: '10' }}>
        <Box w="full" maxW="480px">
          <HStack mb="3" gap="2" fontSize="0.8125rem" color="#475569" flexWrap="wrap">
            <Link href={ROUTES.HOME} style={{ color: '#2855AB', fontWeight: 600 }}>
              {locale === 'hi' ? 'होम' : 'Home'}
            </Link>
            <span>/</span>
            <span>{meta.title[locale]}</span>
            <span>/</span>
            <Text as="span" fontWeight="600" color="#27364D">
              {breadcrumbLabel}
            </Text>
          </HStack>

          <BaseCard bg="#FFFFFF" borderColor="#E4EAF5" shadow="md">
            <Stack gap="5" p={{ base: '5', md: '7' }}>
              <Stack gap="1.5">
                <HStack justifyContent="space-between" flexWrap="wrap" gap="2">
                  <Badge bg="#E3EDFF" color="#2855AB" borderRadius="full" px="3" py="1" fontSize="0.75rem" fontWeight="700">
                    {meta.title[locale]}
                  </Badge>
                  <Badge bg="#F1F5FF" color="#475569" borderRadius="full" px="2.5" py="1" fontSize="0.75rem">
                    {APP_CONFIG.activeVillage.name[locale]}
                  </Badge>
                </HStack>
                <Text as="h1" fontSize={{ base: '1.35rem', md: '1.55rem' }} fontWeight="700" color="#27364D" lineHeight="1.35">
                  {title}
                </Text>
                <Text fontSize="0.9375rem" color="#475569" lineHeight="1.55">
                  {subtitle}
                </Text>
              </Stack>

              {children}

              <Flex pt="3" borderTopWidth="1px" borderColor="#E4EAF5" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap="2">
                <AppLinkButton href={ROUTES.HOME} variant="ghost" size="sm">
                  <ArrowLeft size={16} strokeWidth={ICON_STROKE_WIDTH} />
                  {locale === 'hi' ? 'नागरिक पोर्टल पर लौटें' : 'Citizen Portal'}
                </AppLinkButton>
                {!environment.isProduction ? (
                  <Link href={ROUTES.DEMO} style={{ fontSize: '0.8125rem', color: '#2855AB', fontWeight: 600 }}>
                    {locale === 'hi' ? 'सभी 11 पोर्टल देखें (/demo)' : 'All 11 Portals (/demo)'}
                  </Link>
                ) : null}
              </Flex>
            </Stack>
          </BaseCard>
        </Box>
      </Flex>

      <Box as="footer" py="4" px="4" textAlign="center">
        <Text fontSize="0.8125rem" color="#475569">
          © {new Date().getFullYear()} {tApp('name')} • Designed &amp; Developed by{' '}
          <strong style={{ color: '#2855AB' }}>TAVQEN Technologies</strong>
        </Text>
      </Box>
    </Flex>
  );
}

function RoleLoginViewInner({ roleSlug }: { roleSlug: PortalRoleSlug }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const locale = useLocale() as AppLocale;
  const status = useAuthStore((state) => state.status);
  const activeRole = useAuthStore((state) => state.activeRole);
  const mockLogin = useAuthStore((state) => state.mockLogin);
  const setPendingVerification = useAuthStore((state) => state.setPendingVerification);

  const meta = getPortalMetaBySlug(roleSlug);
  const reason = searchParams.get('reason');
  const [authError, setAuthError] = useState<string | null>(null);
  const [otpRequested, setOtpRequested] = useState(false);
  const [resendSeconds, setResendSeconds] = useState(0);
  const [adminLoading, setAdminLoading] = useState(false);

  useEffect(() => {
    if (status === 'authenticated' && activeRole === meta.role) {
      router.replace(meta.dashboardRoute);
    }
  }, [activeRole, meta.dashboardRoute, meta.role, router, status]);

  useEffect(() => {
    if (resendSeconds <= 0) return undefined;
    const timer = window.setInterval(() => {
      setResendSeconds((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [resendSeconds]);

  const officialForm = useForm<z.infer<typeof officialSignInSchema>>({
    resolver: zodResolver(officialSignInSchema),
    defaultValues: { invitationCode: '', mobile: '', otp: '' },
  });

  const businessForm = useForm<z.infer<typeof businessSignInSchema>>({
    resolver: zodResolver(businessSignInSchema),
    defaultValues: { mobile: '', otp: '' },
  });

  const adminForm = useForm<z.infer<typeof adminSignInSchema>>({
    resolver: zodResolver(adminSignInSchema),
    defaultValues: { adminId: '', passcode: '' },
  });

  const handleRequestOtp = async (mobile: string) => {
    setAuthError(null);
    if (!indianMobileSchema.safeParse(mobile).success) {
      setAuthError(locale === 'hi' ? 'वैध 10-अंकीय मोबाइल नंबर दर्ज करें।' : 'Enter valid 10-digit mobile.');
      return;
    }
    setOtpRequested(true);
    setResendSeconds(30);
  };

  const handleOfficialSubmit = async (values: z.infer<typeof officialSignInSchema>) => {
    setAuthError(null);
    try {
      const code = values.invitationCode.trim().toUpperCase();
      if (code === 'INV-DENIED-2026') {
        router.push(meta.accessDeniedRoute);
        return;
      }
      if (code === 'INV-PENDING-2026') {
        setPendingVerification(MOCK_ROLE_ACCOUNTS[meta.role]);
        router.push(meta.pendingRoute);
        return;
      }
      const response = await authService.verifyInvitation({ code });
      const res = response.data;
      if (res.status === 'DENIED') {
        router.push(meta.accessDeniedRoute);
        return;
      }
      if (res.status === 'PENDING' && res.user) {
        setPendingVerification(res.user);
        router.push(meta.pendingRoute);
        return;
      }
      if (res.invitation.role !== meta.role) {
        setAuthError(
          locale === 'hi'
            ? `यह कोड ${meta.title.hi} भूमिका के लिए नहीं है।`
            : `Invitation code does not belong to ${meta.title.en}.`,
        );
        return;
      }
      if (values.otp !== DEMO_VALID_OTP) {
        setAuthError(locale === 'hi' ? 'अमान्य OTP। परीक्षण कोड 123456 उपयोग करें।' : 'Invalid OTP. Use 123456.');
        return;
      }
      if (res.user) {
        mockLogin({ user: res.user, role: meta.role });
        router.push(meta.dashboardRoute);
      }
    } catch {
      setAuthError(locale === 'hi' ? 'आमंत्रण कोड मान्य नहीं है।' : 'Invalid invitation code.');
    }
  };

  const handleBusinessSubmit = async (values: z.infer<typeof businessSignInSchema>) => {
    setAuthError(null);
    try {
      const response = await authService.verifyOtp({
        mobile: values.mobile,
        otp: values.otp,
        flow: 'BUSINESS',
      });
      const res = response.data;
      mockLogin({ user: res.user, role: meta.role });
      router.push(res.isNewUser ? `${meta.rootRoute}/register` : meta.dashboardRoute);
    } catch {
      setAuthError(locale === 'hi' ? 'मोबाइल या OTP सत्यापन विफल रहा। परीक्षण OTP: 123456' : 'OTP verification failed. Use 123456.');
    }
  };

  const handleAdminSubmit = async (values: z.infer<typeof adminSignInSchema>) => {
    setAuthError(null);
    setAdminLoading(true);
    try {
      const response = await authService.adminLogin(values);
      mockLogin({ user: response.data.user, role: meta.role });
      router.push(meta.dashboardRoute);
    } catch {
      setAuthError(locale === 'hi' ? 'अमान्य एडमिन आईडी या पासकोड।' : 'Invalid admin ID or passcode.');
    } finally {
      setAdminLoading(false);
    }
  };

  const handleQuickDemoLogin = () => {
    const user = MOCK_ROLE_ACCOUNTS[meta.role];
    mockLogin({ user, role: meta.role });
    router.push(meta.dashboardRoute);
  };

  return (
    <RoleAuthShell
      roleSlug={roleSlug}
      breadcrumbLabel={locale === 'hi' ? 'लॉगिन' : 'Sign In'}
      title={
        meta.authKind === 'BUSINESS_OTP'
          ? locale === 'hi'
            ? 'व्यवसाय स्वामी पोर्टल लॉगिन'
            : 'Business Owner Portal Sign In'
          : meta.authKind === 'ADMIN_CREDENTIAL'
            ? locale === 'hi'
              ? 'TAVQEN सुपर एडमिन लॉगिन'
              : 'TAVQEN Super Admin Console'
            : `${meta.title[locale]} ${locale === 'hi' ? 'लॉगिन' : 'Sign In'}`
      }
      subtitle={meta.subtitle[locale]}
    >
      <Stack gap="4">
        {reason === 'session_expired' ? (
          <PortalAlertStrip tone="warning">
            {locale === 'hi' ? 'कृपया आगे बढ़ने के लिए पुनः साइन इन करें।' : 'Session ended or inactive. Please sign in to continue.'}
          </PortalAlertStrip>
        ) : null}

        {authError ? <PortalAlertStrip tone="danger">{authError}</PortalAlertStrip> : null}

        {meta.authKind === 'OFFICIAL_INVITATION' ? (
          <form onSubmit={officialForm.handleSubmit(handleOfficialSubmit)} noValidate>
            <Stack gap="4">
              <TextField
                label={locale === 'hi' ? 'आधिकारिक आमंत्रण कोड' : 'Official Invitation Code'}
                required
                placeholder={meta.demoInvitationCode}
                error={officialForm.formState.errors.invitationCode?.message}
                {...officialForm.register('invitationCode')}
              />

              <MobileNumberField
                label={locale === 'hi' ? 'पंजीकृत मोबाइल नंबर' : 'Registered Mobile Number'}
                required
                placeholder={meta.demoMobile}
                error={officialForm.formState.errors.mobile?.message}
                {...officialForm.register('mobile')}
              />

              <HStack justifyContent="space-between" flexWrap="wrap" gap="2">
                <AppButton
                  type="button"
                  size="sm"
                  variant="secondary"
                  disabled={resendSeconds > 0}
                  onClick={() => handleRequestOtp(officialForm.getValues('mobile'))}
                >
                  <Send size={14} strokeWidth={ICON_STROKE_WIDTH} />
                  {resendSeconds > 0
                    ? `${locale === 'hi' ? 'पुनः भेजें' : 'Resend'} (${resendSeconds}s)`
                    : locale === 'hi'
                      ? 'सत्यापन OTP भेजें'
                      : 'Send Verification OTP'}
                </AppButton>
                {otpRequested ? (
                  <Text fontSize="0.75rem" color="#2855AB" fontWeight="600">
                    {locale === 'hi' ? 'OTP भेजा गया (123456)' : 'OTP Sent (123456)'}
                  </Text>
                ) : null}
              </HStack>

              <Controller
                control={officialForm.control}
                name="otp"
                render={({ field }) => (
                  <Stack gap="1.5">
                    <Text fontSize="0.875rem" fontWeight="600" color="#27364D">
                      {locale === 'hi' ? '6-अंकीय सत्यापन OTP' : '6-Digit Verification OTP'}
                    </Text>
                    <OTPInput value={field.value} onChange={field.onChange} />
                    {officialForm.formState.errors.otp ? (
                      <Text fontSize="0.75rem" color="#B91C1C">
                        {officialForm.formState.errors.otp.message}
                      </Text>
                    ) : null}
                  </Stack>
                )}
              />

              <AppButton type="submit" variant="primary" fullWidth>
                {locale === 'hi' ? 'सत्यापित करें और डैशबोर्ड खोलें' : 'Verify & Open Dashboard'}
              </AppButton>
            </Stack>
          </form>
        ) : null}

        {meta.authKind === 'BUSINESS_OTP' ? (
          <form onSubmit={businessForm.handleSubmit(handleBusinessSubmit)} noValidate>
            <Stack gap="4">
              <MobileNumberField
                label={locale === 'hi' ? 'व्यवसाय पंजीकृत मोबाइल नंबर' : 'Registered Business Mobile'}
                required
                placeholder={meta.demoMobile}
                error={businessForm.formState.errors.mobile?.message}
                {...businessForm.register('mobile')}
              />

              <HStack justifyContent="space-between">
                <AppButton
                  type="button"
                  size="sm"
                  variant="secondary"
                  disabled={resendSeconds > 0}
                  onClick={() => handleRequestOtp(businessForm.getValues('mobile'))}
                >
                  <Send size={14} strokeWidth={ICON_STROKE_WIDTH} />
                  {resendSeconds > 0
                    ? `${locale === 'hi' ? 'पुनः भेजें' : 'Resend'} (${resendSeconds}s)`
                    : locale === 'hi'
                      ? 'OTP भेजें'
                      : 'Send OTP'}
                </AppButton>
                {otpRequested ? (
                  <Text fontSize="0.75rem" color="#2855AB" fontWeight="600">
                    OTP: 123456
                  </Text>
                ) : null}
              </HStack>

              <Controller
                control={businessForm.control}
                name="otp"
                render={({ field }) => (
                  <Stack gap="1.5">
                    <Text fontSize="0.875rem" fontWeight="600" color="#27364D">
                      {locale === 'hi' ? '6-अंकीय OTP' : '6-Digit OTP'}
                    </Text>
                    <OTPInput value={field.value} onChange={field.onChange} />
                  </Stack>
                )}
              />

              <AppButton type="submit" variant="primary" fullWidth>
                {locale === 'hi' ? 'लॉगिन / पंजीकरण जारी रखें' : 'Sign In / Continue Registration'}
              </AppButton>
            </Stack>
          </form>
        ) : null}

        {meta.authKind === 'ADMIN_CREDENTIAL' ? (
          <form onSubmit={adminForm.handleSubmit(handleAdminSubmit)} noValidate>
            <Stack gap="4">
              <TextField
                label={locale === 'hi' ? 'एडमिन ईमेल / आईडी' : 'Admin Identifier / Email'}
                required
                placeholder={meta.demoAdminId}
                error={adminForm.formState.errors.adminId?.message}
                {...adminForm.register('adminId')}
              />
              <TextField
                label={locale === 'hi' ? 'प्रशासनिक पासकोड' : 'Administrative Passcode'}
                type="password"
                required
                placeholder="••••••••••••"
                error={adminForm.formState.errors.passcode?.message}
                {...adminForm.register('passcode')}
              />
              <AppButton type="submit" variant="primary" fullWidth loading={adminLoading}>
                <ShieldCheck size={16} strokeWidth={ICON_STROKE_WIDTH} />
                {locale === 'hi' ? 'एडमिन कंसोल में प्रवेश करें' : 'Access Admin Console'}
              </AppButton>
            </Stack>
          </form>
        ) : null}

        {!environment.isProduction ? (
          <Box bg="#F1F5FF" borderWidth="1px" borderColor="#CBD8EF" borderRadius="12px" p="3.5">
            <Stack gap="2.5">
              <HStack justifyContent="space-between" flexWrap="wrap" gap="2">
                <Text fontSize="0.8125rem" fontWeight="700" color="#2855AB">
                  {locale === 'hi' ? 'डेवलपमेंट परीक्षण त्वरित प्रवेश' : 'Development Quick Access'}
                </Text>
                <Badge bg="#FFFFFF" color="#3768C9" borderWidth="1px" borderColor="#CBD8EF">
                  DEV ONLY
                </Badge>
              </HStack>
              <Text fontSize="0.75rem" color="#475569">
                {meta.demoInvitationCode ? `${meta.demoInvitationCode} • ` : ''}
                {meta.demoMobile ? `${meta.demoMobile} • ` : ''}
                {meta.demoAdminId ? `${meta.demoAdminId} • ` : ''}
                {meta.demoOtp ? `OTP ${meta.demoOtp}` : meta.demoPasscode}
              </Text>
              <HStack gap="2" flexWrap="wrap">
                <AppButton
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    if (meta.authKind === 'OFFICIAL_INVITATION') {
                      officialForm.setValue('invitationCode', meta.demoInvitationCode ?? '');
                      officialForm.setValue('mobile', meta.demoMobile ?? '');
                      officialForm.setValue('otp', meta.demoOtp ?? DEMO_VALID_OTP);
                    } else if (meta.authKind === 'BUSINESS_OTP') {
                      businessForm.setValue('mobile', meta.demoMobile ?? '');
                      businessForm.setValue('otp', meta.demoOtp ?? DEMO_VALID_OTP);
                    } else {
                      adminForm.setValue('adminId', meta.demoAdminId ?? '');
                      adminForm.setValue('passcode', meta.demoPasscode ?? '');
                    }
                  }}
                >
                  {locale === 'hi' ? 'फ़ॉर्म भरें' : 'Fill Sample'}
                </AppButton>
                <AppButton size="sm" variant="secondary" onClick={handleQuickDemoLogin}>
                  {locale === 'hi' ? 'सीधा डैशबोर्ड खोलें' : 'Instant Demo Login'}
                </AppButton>
              </HStack>
            </Stack>
          </Box>
        ) : null}
      </Stack>
    </RoleAuthShell>
  );
}

export function RoleLoginView({ roleSlug }: { roleSlug: PortalRoleSlug }) {
  return (
    <Suspense fallback={null}>
      <RoleLoginViewInner roleSlug={roleSlug} />
    </Suspense>
  );
}

export function RoleVerifyOtpView({ roleSlug }: { roleSlug: PortalRoleSlug }) {
  const router = useRouter();
  const locale = useLocale() as AppLocale;
  const mockLogin = useAuthStore((state) => state.mockLogin);
  const meta = getPortalMetaBySlug(roleSlug);
  const [otp, setOtp] = useState('');
  const [err, setErr] = useState<string | null>(null);

  const onVerify = () => {
    if (otp !== DEMO_VALID_OTP) {
      setErr(locale === 'hi' ? 'अमान्य OTP। 123456 दर्ज करें।' : 'Invalid OTP. Enter 123456.');
      return;
    }
    mockLogin({ user: MOCK_ROLE_ACCOUNTS[meta.role], role: meta.role });
    router.push(meta.dashboardRoute);
  };

  return (
    <RoleAuthShell
      roleSlug={roleSlug}
      breadcrumbLabel={locale === 'hi' ? 'OTP सत्यापन' : 'Verify OTP'}
      title={locale === 'hi' ? 'दो-चरणीय OTP सत्यापन' : 'Two-Step OTP Verification'}
      subtitle={locale === 'hi' ? 'परीक्षण कोड 123456 दर्ज कर डैशबोर्ड खोलें।' : 'Enter sample OTP 123456 to continue.'}
    >
      <Stack gap="4">
        {err ? <PortalAlertStrip tone="danger">{err}</PortalAlertStrip> : null}
        <OTPInput value={otp} onChange={setOtp} />
        <AppButton variant="primary" onClick={onVerify}>
          <KeyRound size={16} strokeWidth={ICON_STROKE_WIDTH} />
          {locale === 'hi' ? 'सत्यापित करें' : 'Verify & Proceed'}
        </AppButton>
      </Stack>
    </RoleAuthShell>
  );
}

export function RolePendingVerificationView({ roleSlug }: { roleSlug: PortalRoleSlug }) {
  const router = useRouter();
  const locale = useLocale() as AppLocale;
  const meta = getPortalMetaBySlug(roleSlug);
  const [sent, setSent] = useState(false);

  return (
    <RoleAuthShell
      roleSlug={roleSlug}
      breadcrumbLabel={locale === 'hi' ? 'सत्यापन लंबित' : 'Pending Verification'}
      title={locale === 'hi' ? 'नियुक्ति सत्यापन प्रक्रियाधीन' : 'Appointment Verification Pending'}
      subtitle={
        locale === 'hi'
          ? 'ग्राम पंचायत प्रशासन द्वारा आपके पद एवं आमंत्रण की समीक्षा की जा रही है।'
          : 'Your designation and invitation details are currently under review.'
      }
    >
      <Stack gap="4">
        <HStack gap="2" color="#9A3412">
          <Clock size={20} strokeWidth={ICON_STROKE_WIDTH} />
          <Text fontWeight="700">{locale === 'hi' ? 'समीक्षा जारी है' : 'Verification In Progress'}</Text>
        </HStack>
        {sent ? (
          <PortalAlertStrip tone="info">
            {locale === 'hi' ? 'सत्यापन अनुस्मारक भेज दिया गया है।' : 'Verification review reminder sent.'}
          </PortalAlertStrip>
        ) : null}
        <HStack gap="3" flexWrap="wrap">
          <AppButton variant="primary" onClick={() => setSent(true)}>
            {locale === 'hi' ? 'समीक्षा अनुरोध भेजें' : 'Request Review'}
          </AppButton>
          <AppButton variant="outline" onClick={() => router.push(meta.rootRoute)}>
            {locale === 'hi' ? 'लॉगिन पर लौटें' : 'Return to Login'}
          </AppButton>
        </HStack>
      </Stack>
    </RoleAuthShell>
  );
}

export function RoleAccessDeniedView({ roleSlug }: { roleSlug: PortalRoleSlug }) {
  const locale = useLocale() as AppLocale;
  const meta = getPortalMetaBySlug(roleSlug);

  return (
    <RoleAuthShell
      roleSlug={roleSlug}
      breadcrumbLabel={locale === 'hi' ? 'पहुंच अस्वीकृत' : 'Access Denied'}
      title={locale === 'hi' ? `${meta.portalName.hi} पहुंच प्रतिबंधित` : `${meta.portalName.en} Restricted`}
      subtitle={
        locale === 'hi'
          ? `यह कार्यक्षेत्र केवल सत्यापित ${meta.title.hi} खाते के लिए है।`
          : `This workspace is reserved for verified ${meta.title.en} accounts.`
      }
    >
      <Stack gap="4">
        <HStack gap="2" color="#B91C1C">
          <ShieldAlert size={20} strokeWidth={ICON_STROKE_WIDTH} />
          <Text fontWeight="700">{locale === 'hi' ? 'पहुंच अस्वीकृत' : 'Access Denied'}</Text>
        </HStack>
        <PortalAlertStrip tone="danger">
          {locale === 'hi'
            ? 'कृपया इस भूमिका के अधिकृत खाते से साइन इन करें या नागरिक पोर्टल पर जाएं।'
            : 'Please sign in with an authorized account for this role or return to the Citizen portal.'}
        </PortalAlertStrip>
        <HStack gap="3" flexWrap="wrap">
          <AppLinkButton href={meta.rootRoute} variant="primary">
            {locale === 'hi' ? 'भूमिका लॉगिन' : 'Role Login'}
          </AppLinkButton>
          <AppLinkButton href={ROUTES.HOME} variant="outline">
            {locale === 'hi' ? 'नागरिक पोर्टल' : 'Citizen Portal'}
          </AppLinkButton>
        </HStack>
      </Stack>
    </RoleAuthShell>
  );
}

export function RoleSelectRoleView({ roleSlug }: { roleSlug: PortalRoleSlug }) {
  const router = useRouter();
  const locale = useLocale() as AppLocale;
  const mockLogin = useAuthStore((state) => state.mockLogin);
  const meta = getPortalMetaBySlug(roleSlug);

  return (
    <RoleAuthShell
      roleSlug={roleSlug}
      breadcrumbLabel={locale === 'hi' ? 'भूमिका चयन' : 'Select Role'}
      title={locale === 'hi' ? 'सक्रिय कार्य-भूमिका चुनें' : 'Select Active Workspace Role'}
      subtitle={locale === 'hi' ? 'आगे बढ़ने के लिए अपनी सत्यापित भूमिका की पुष्टि करें।' : 'Confirm your verified role assignment.'}
    >
      <Stack gap="3">
        <Box p="4" borderWidth="1px" borderColor="#3768C9" bg="#EFF6FF" borderRadius="12px">
          <HStack justifyContent="space-between">
            <Stack gap="0.5">
              <Text fontWeight="700" color="#27364D">{meta.title[locale]}</Text>
              <Text fontSize="0.8125rem" color="#475569">{APP_CONFIG.activeVillage.name[locale]}</Text>
            </Stack>
            <CheckCircle2 size={20} color="#3768C9" />
          </HStack>
        </Box>
        <AppButton
          variant="primary"
          onClick={() => {
            mockLogin({ user: MOCK_ROLE_ACCOUNTS[meta.role], role: meta.role });
            router.push(meta.dashboardRoute);
          }}
        >
          {locale === 'hi' ? 'चयनित पोर्टल खोलें' : 'Continue to Portal'}
        </AppButton>
      </Stack>
    </RoleAuthShell>
  );
}
