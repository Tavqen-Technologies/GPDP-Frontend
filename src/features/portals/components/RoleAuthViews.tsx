import { Badge, Box, Flex, HStack, Stack, Text } from '@chakra-ui/react';
import { LuArrowLeft, LuCircleCheck, LuClock, LuKeyRound, LuShieldAlert } from 'react-icons/lu';
import { Link, useNavigate } from 'react-router-dom';
import { useLocale, useTranslations } from '@/i18n/I18nContext';
import { type ReactNode, Suspense, useEffect, useState } from 'react';
import { FontSizeControl, LanguageSwitcher, SkipToContent } from '@/components/accessibility';
import { BaseCard } from '@/components/cards/base-card';
import { GPDPBrandLoader } from '@/components/common/GPDPBrandLoader';
import { ResponsiveContainer } from '@/components/common/responsive-container';
import { BrandMark } from '@/components/layouts/shared/LayoutControls';
import { AppButton, AppLinkButton } from '@/components/ui/button';
import { OTPInput } from '@/components/ui/otp-input';
import { APP_CONFIG } from '@/config/app.config';
import { environment } from '@/config/environment';
import { ROUTES } from '@/config/routes.config';
import { DEMO_VALID_OTP, MOCK_ROLE_ACCOUNTS } from '@/mocks/data/mock-db';
import { useAuthStore } from '@/store';
import { AUTH_HEADER_GRADIENT_STYLE, ICON_STROKE_WIDTH, JIVNARA_SHADOWS } from '@/theme';
import type { AppLocale } from '@/types';
import { getPortalMetaBySlug } from '../role-metadata';
import type { PortalRoleSlug } from '../types';
import { PortalAlertStrip } from './PortalPrimitives';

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
      bg="#FFFFFF"
      data-portal={roleSlug}
      style={AUTH_HEADER_GRADIENT_STYLE}
    >
      <SkipToContent targetId="main-content" />

      <Box as="header" bg="#FFFFFF" borderBottomWidth="1px" borderColor="#E7EDF3">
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
          <HStack mb="3" gap="2" fontSize="0.8125rem" color="#64748B" flexWrap="wrap">
            <Link to={ROUTES.HOME} style={{ color: '#0F3D6E', fontWeight: 600 }}>
              {locale === 'hi' ? 'होम' : 'Home'}
            </Link>
            <span>/</span>
            <span>{meta.title[locale]}</span>
            <span>/</span>
            <Text as="span" fontWeight="600" color="#111827">
              {breadcrumbLabel}
            </Text>
          </HStack>

          <BaseCard bg="#FFFFFF" borderColor="#E7EDF3" borderRadius="18px" boxShadow={JIVNARA_SHADOWS.cardAndKpi}>
            <Stack gap="5" p={{ base: '5', md: '7' }}>
              <Stack gap="1.5">
                <HStack justifyContent="space-between" flexWrap="wrap" gap="2">
                  <Badge bg="#EBF2F9" color="#0F3D6E" borderRadius="full" px="3" py="1" fontSize="0.75rem" fontWeight="700">
                    {meta.title[locale]}
                  </Badge>
                  <Badge bg="#EBF2F9" color="#0F3D6E" borderRadius="full" px="2.5" py="1" fontSize="0.75rem">
                    {APP_CONFIG.activeVillage.name[locale]}
                  </Badge>
                </HStack>
                <Text as="h1" fontSize={{ base: '1.35rem', md: '1.55rem' }} fontWeight="700" color="#111827" lineHeight="1.35">
                  {title}
                </Text>
                <Text fontSize="0.9375rem" color="#111827" lineHeight="1.55">
                  {subtitle}
                </Text>
              </Stack>

              {children}

              <Flex pt="3" borderTopWidth="1px" borderColor="#E7EDF3" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap="2">
                <AppLinkButton href={ROUTES.HOME} variant="ghost" size="sm">
                  <LuArrowLeft size={16} strokeWidth={ICON_STROKE_WIDTH} />
                  {locale === 'hi' ? 'नागरिक पोर्टल पर लौटें' : 'Citizen Portal'}
                </AppLinkButton>
                {!environment.isProduction ? (
                  <Link to={ROUTES.DEMO} style={{ fontSize: '0.8125rem', color: '#0F3D6E', fontWeight: 600 }}>
                    {locale === 'hi' ? 'सभी 11 पोर्टल देखें (/demo)' : 'All 11 Portals (/demo)'}
                  </Link>
                ) : null}
              </Flex>
            </Stack>
          </BaseCard>
        </Box>
      </Flex>

      <Box as="footer" py="4" px="4" textAlign="center" borderTopWidth="1px" borderColor="#E7EDF3" bg="#EBF2F9">
        <Text fontSize="0.8125rem" color="#111827">
          © {new Date().getFullYear()} {tApp('name')} • Designed &amp; Developed by{' '}
          <strong style={{ color: '#0F3D6E' }}>TAVQEN Technologies</strong>
        </Text>
      </Box>
    </Flex>
  );
}

/**
 * Role-root redirect guard for role portals:
 * Unauthenticated users redirect to /login; authenticated users to their dashboard or /unauthorized.
 */
function RoleLoginViewInner({ roleSlug }: { roleSlug: PortalRoleSlug }) {
  const navigate = useNavigate();
  const status = useAuthStore((state) => state.status);
  const authInitialized = useAuthStore((state) => state.authInitialized);
  const activeRole = useAuthStore((state) => state.activeRole);
  const meta = getPortalMetaBySlug(roleSlug);

  useEffect(() => {
    if (!authInitialized) return;
    if (status === 'authenticated' && activeRole) {
      if (activeRole === meta.role) {
        navigate(meta.dashboardRoute, { replace: true });
      } else {
        navigate(ROUTES.UNAUTHORIZED, { replace: true });
      }
      return;
    }
    navigate(ROUTES.AUTH.LOGIN, { replace: true });
  }, [activeRole, authInitialized, meta.dashboardRoute, meta.role, navigate, status]);

  return <GPDPBrandLoader fullScreen />;
}

export function RoleLoginView({ roleSlug }: { roleSlug: PortalRoleSlug }) {
  return (
    <Suspense fallback={null}>
      <RoleLoginViewInner roleSlug={roleSlug} />
    </Suspense>
  );
}

export function RoleVerifyOtpView({ roleSlug }: { roleSlug: PortalRoleSlug }) {
  const navigate = useNavigate();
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
    navigate(meta.dashboardRoute);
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
          <LuKeyRound size={16} strokeWidth={ICON_STROKE_WIDTH} />
          {locale === 'hi' ? 'सत्यापित करें' : 'Verify & Proceed'}
        </AppButton>
      </Stack>
    </RoleAuthShell>
  );
}

export function RolePendingVerificationView({ roleSlug }: { roleSlug: PortalRoleSlug }) {
  const navigate = useNavigate();
  const locale = useLocale() as AppLocale;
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
        <HStack gap="2" color="#C2410C">
          <LuClock size={20} strokeWidth={ICON_STROKE_WIDTH} />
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
          <AppButton variant="outline" onClick={() => navigate(ROUTES.AUTH.LOGIN)}>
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
        <HStack gap="2" color="#AE1633">
          <LuShieldAlert size={20} strokeWidth={ICON_STROKE_WIDTH} />
          <Text fontWeight="700">{locale === 'hi' ? 'पहुंच अस्वीकृत' : 'Access Denied'}</Text>
        </HStack>
        <PortalAlertStrip tone="danger">
          {locale === 'hi'
            ? 'कृपया इस भूमिका के अधिकृत खाते से साइन इन करें या नागरिक पोर्टल पर जाएं।'
            : 'Please sign in with an authorized account for this role or return to the Citizen portal.'}
        </PortalAlertStrip>
        <HStack gap="3" flexWrap="wrap">
          <AppLinkButton href={ROUTES.AUTH.LOGIN} variant="primary">
            {locale === 'hi' ? 'लॉगिन' : 'Login'}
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
  const navigate = useNavigate();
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
        <Box p="4" borderWidth="1px" borderColor="#0F3D6E" bg="#EBF2F9" borderRadius="14px">
          <HStack justifyContent="space-between">
            <Stack gap="0.5">
              <Text fontWeight="700" color="#111827">{meta.title[locale]}</Text>
              <Text fontSize="0.8125rem" color="#111827">{APP_CONFIG.activeVillage.name[locale]}</Text>
            </Stack>
            <LuCircleCheck size={20} color="#0F3D6E" />
          </HStack>
        </Box>
        <AppButton
          variant="primary"
          onClick={() => {
            mockLogin({ user: MOCK_ROLE_ACCOUNTS[meta.role], role: meta.role });
            navigate(meta.dashboardRoute);
          }}
        >
          {locale === 'hi' ? 'चयनित पोर्टल खोलें' : 'Continue to Portal'}
        </AppButton>
      </Stack>
    </RoleAuthShell>
  );
}
