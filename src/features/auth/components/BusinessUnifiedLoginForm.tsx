import { Badge, Box, chakra, HStack, Stack, Text } from '@chakra-ui/react';
import { LuBriefcase, LuEye, LuEyeOff, LuKeyRound, LuLogIn, LuUserPlus } from 'react-icons/lu';
import { Link, useNavigate } from 'react-router-dom';
import { useLocale, useTranslations } from '@/i18n/I18nContext';
import { useState } from 'react';
import { AppAlert } from '@/components/feedback/alert';
import { TextField } from '@/components/forms/text-field';
import { AppButton, AppLinkButton } from '@/components/ui/button';
import { ROUTES } from '@/config/routes.config';
import { AppApiError } from '@/services/api/errors';
import { useAuthStore } from '@/store';
import { ICON_SIZES, ICON_STROKE_WIDTH } from '@/theme';
import type { AppLocale } from '@/types';
import { ROLE_DASHBOARD_MAP } from '@/utils/authorization';
import { authService } from '../services/auth.service';
import { MobileOtpFlow } from './MobileOtpFlow';

/**
 * Unified Business Owner Login supporting either:
 * 1) Password Login (Mobile or Login ID like UMARWADA-BUS-01 + Password)
 * 2) OTP Login (Registered Mobile + 6-digit OTP)
 * Includes registration CTA and Sachiv verification notice.
 */
export function BusinessUnifiedLoginForm() {
  const navigate = useNavigate();
  const locale = useLocale() as AppLocale;
  const t = useTranslations();
  const tAuth = useTranslations('auth');
  const mockLogin = useAuthStore((state) => state.mockLogin);

  const [authMethod, setAuthMethod] = useState<'OTP' | 'PASSWORD'>('OTP');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier.trim() || password.length < 6) {
      setErrorMsg(tAuth('invalidCredentialsError'));
      return;
    }
    setErrorMsg(null);
    setBusy(true);
    try {
      const res = await authService.login({
        identifier: identifier.trim(),
        password,
        loginMode: 'BUSINESS',
      });
      mockLogin({
        user: res.data.user,
        role: res.data.user.role,
        sessionId: res.data.sessionId,
        expiresAt: res.data.expiresAt,
      });
      navigate(res.data.redirectTo || ROLE_DASHBOARD_MAP[res.data.user.role]);
    } catch (error) {
      if (error instanceof AppApiError) {
        setErrorMsg(t.has(error.messageKey) ? t(error.messageKey) : error.message);
      } else {
        setErrorMsg(t('errors.genericDescription'));
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <Stack gap="4">
      <HStack justifyContent="space-between" alignItems="center" flexWrap="wrap" gap="2">
        <HStack gap="2">
          <LuBriefcase size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} color="#0F766E" />
          <Text fontWeight="700" color="#111827">
            {tAuth('businessLogin')}
          </Text>
        </HStack>
        <Badge bg="#FFF1DE" color="#924400" borderRadius="full" px="2.5" py="0.5" fontSize="xs">
          {locale === 'hi' ? 'सचिव सत्यापन आवश्यक' : 'Sachiv Verification Required'}
        </Badge>
      </HStack>

      <HStack gap="2" bg="#EBF2F9" p="1" borderRadius="12px" borderWidth="1px" borderColor="#DCE5EE">
        <Box flex="1">
          <AppButton
            type="button"
            size="sm"
            fullWidth
            variant={authMethod === 'OTP' ? 'secondary' : 'ghost'}
            onClick={() => setAuthMethod('OTP')}
          >
            {locale === 'hi' ? 'मोबाइल OTP से लॉगिन' : 'OTP Login'}
          </AppButton>
        </Box>
        <Box flex="1">
          <AppButton
            type="button"
            size="sm"
            fullWidth
            variant={authMethod === 'PASSWORD' ? 'secondary' : 'ghost'}
            startIcon={<LuKeyRound size={14} />}
            onClick={() => setAuthMethod('PASSWORD')}
          >
            {locale === 'hi' ? 'ID व पासवर्ड से लॉगिन' : 'ID & Password'}
          </AppButton>
        </Box>
      </HStack>

      {authMethod === 'OTP' ? (
        <MobileOtpFlow flow="BUSINESS" />
      ) : (
        <form onSubmit={handlePasswordSubmit} noValidate>
          <Stack gap="4">
            {errorMsg ? (
              <AppAlert status="error" title={tAuth('businessLogin')} description={errorMsg} />
            ) : null}
            <TextField
              name="business-identifier"
              label={tAuth('businessOrLoginIdLabel')}
              placeholder="UMARWADA-BUS-01 / 9876543219"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              required
            />
            <Box position="relative">
              <TextField
                name="business-password"
                type={showPassword ? 'text' : 'password'}
                label={tAuth('passwordLabel')}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <chakra.button
                type="button"
                aria-label={showPassword ? tAuth('hidePassword') : tAuth('showPassword')}
                onClick={() => setShowPassword((prev) => !prev)}
                position="absolute"
                right="12px"
                top="36px"
                color="#64748B"
                cursor="pointer"
              >
                {showPassword ? <LuEyeOff size={18} /> : <LuEye size={18} />}
              </chakra.button>
            </Box>
            <AppButton
              type="submit"
              variant="primary"
              size="lg"
              loading={busy}
              startIcon={<LuLogIn size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} />}
              fullWidth
            >
              {tAuth('businessLogin')}
            </AppButton>
          </Stack>
        </form>
      )}

      <HStack justifyContent="space-between" flexWrap="wrap" gap="2" pt="1" borderTopWidth="1px" borderColor="#E7EDF3">
        <AppLinkButton
          href={`${ROUTES.AUTH.REGISTER}?type=business`}
          variant="outline"
          size="sm"
          startIcon={<LuUserPlus size={15} strokeWidth={ICON_STROKE_WIDTH} />}
        >
          {locale === 'hi' ? 'नया व्यवसाय पंजीकरण' : 'Register New Business'}
        </AppLinkButton>
        <Link
          to={ROUTES.AUTH.FORGOT_PASSWORD}
          style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#0F3D6E' }}
        >
          {tAuth('forgotPassword')}
        </Link>
      </HStack>
    </Stack>
  );
}
