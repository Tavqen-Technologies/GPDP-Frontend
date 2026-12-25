import { Stack, Text, HStack } from '@chakra-ui/react';
import { LuArrowLeft, LuCircleCheck, LuKeyRound, LuLock, LuSend } from 'react-icons/lu';
import { Link, useNavigate } from 'react-router-dom';
import { useLocale, useTranslations } from '@/i18n/I18nContext';
import { useState } from 'react';
import { AppAlert } from '@/components/feedback/alert';
import { TextField } from '@/components/forms/text-field';
import { AppButton } from '@/components/ui/button';
import { OTPInput } from '@/components/ui/otp-input';
import { ROUTES } from '@/config/routes.config';
import { AppApiError } from '@/services/api/errors';
import { useAuthStore } from '@/store';
import { ICON_SIZES, ICON_STROKE_WIDTH } from '@/theme';
import type { AppLocale } from '@/types';
import { ROLE_DASHBOARD_MAP } from '@/utils/authorization';
import { authService } from '../services/auth.service';

export function ForgotPasswordView() {
  const navigate = useNavigate();
  const locale = useLocale() as AppLocale;
  const t = useTranslations();
  const tAuth = useTranslations('auth');
  const [identifier, setIdentifier] = useState('');
  const [sentInfo, setSentInfo] = useState<{ maskedMobile: string; loginId?: string } | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier.trim()) {
      setErrorMsg(t('validation.required'));
      return;
    }
    setBusy(true);
    setErrorMsg(null);
    try {
      const res = await authService.forgotPassword({ identifier: identifier.trim() });
      setSentInfo({ maskedMobile: res.data.maskedMobile, loginId: res.data.loginId });
    } catch (error) {
      setErrorMsg(error instanceof AppApiError ? t(error.messageKey) : t('errors.genericDescription'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Stack gap="4">
      <HStack justifyContent="space-between" alignItems="center">
        <Text as="h2" textStyle="heading3">
          {locale === 'hi' ? 'पासवर्ड पुनर्प्राप्ति' : 'Forgot Password'}
        </Text>
        <Link to={ROUTES.AUTH.LOGIN} style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '0.875rem', fontWeight: 600, color: '#075A95' }}>
          <LuArrowLeft size={14} />
          <span>{tAuth('backToLogin')}</span>
        </Link>
      </HStack>

      <Text textStyle="bodySmall" color="fg.muted">
        {locale === 'hi'
          ? 'अपनी लॉगिन आईडी, ईमेल या पंजीकृत मोबाइल नंबर दर्ज करें। सत्यापन OTP भेजा जाएगा।'
          : 'Enter your Login ID, email, or registered mobile number to receive a simulated verification OTP.'}
      </Text>

      {errorMsg ? <AppAlert status="error" title={t('errors.genericTitle')} description={errorMsg} /> : null}

      {sentInfo ? (
        <Stack gap="4">
          <AppAlert
            status="success"
            title={locale === 'hi' ? 'सत्यापन कोड भेजा गया' : 'Verification OTP Sent'}
            description={
              locale === 'hi'
                ? `${sentInfo.maskedMobile} पर सिम्युलेटेड OTP (123456) भेजा गया है।`
                : `Simulated reset OTP (123456) sent to ${sentInfo.maskedMobile}.`
            }
          />
          <AppButton
            variant="primary"
            onClick={() =>
              navigate(
                `${ROUTES.AUTH.RESET_PASSWORD}?identifier=${encodeURIComponent(sentInfo.loginId || identifier)}`,
              )
            }
          >
            {locale === 'hi' ? 'नया पासवर्ड सेट करें' : 'Continue to Reset Password'}
          </AppButton>
        </Stack>
      ) : (
        <form onSubmit={handleSubmit} noValidate>
          <Stack gap="4">
            <TextField
              name="forgot-identifier"
              label={tAuth('loginIdOrEmailLabel')}
              placeholder={tAuth('loginIdOrEmailPlaceholder')}
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              required
            />
            <AppButton
              type="submit"
              variant="primary"
              loading={busy}
              startIcon={<LuSend size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} />}
            >
              {tAuth('sendOtp')}
            </AppButton>
          </Stack>
        </form>
      )}
    </Stack>
  );
}

export function ResetPasswordView({ initialIdentifier = '' }: { initialIdentifier?: string }) {
  const navigate = useNavigate();
  const locale = useLocale() as AppLocale;
  const t = useTranslations();
  const tAuth = useTranslations('auth');

  const [identifier, setIdentifier] = useState(initialIdentifier);
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!identifier.trim() || !/^\d{6}$/.test(otp)) {
      setErrorMsg(t('validation.invalidOtp'));
      return;
    }
    if (newPassword.length < 8) {
      setErrorMsg(locale === 'hi' ? 'पासवर्ड कम से कम 8 अक्षरों का होना चाहिए।' : 'Password must be at least 8 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMsg(locale === 'hi' ? 'दोनों पासवर्ड मेल नहीं खाते।' : 'Passwords do not match.');
      return;
    }

    setBusy(true);
    try {
      await authService.resetPassword({
        identifier: identifier.trim(),
        otp,
        newPassword,
      });
      setDone(true);
    } catch (error) {
      setErrorMsg(error instanceof AppApiError ? t(error.messageKey) : t('errors.genericDescription'));
    } finally {
      setBusy(false);
    }
  };

  if (done) {
    return (
      <Stack gap="4">
        <HStack gap="2" color="#19663D">
          <LuCircleCheck size={24} />
          <Text as="h2" textStyle="heading3">
            {locale === 'hi' ? 'पासवर्ड सफलतापूर्वक बदला गया' : 'Password Reset Successful'}
          </Text>
        </HStack>
        <AppButton variant="primary" onClick={() => navigate(ROUTES.AUTH.LOGIN)}>
          {tAuth('backToLogin')}
        </AppButton>
      </Stack>
    );
  }

  return (
    <Stack gap="4">
      <Text as="h2" textStyle="heading3">
        {locale === 'hi' ? 'नया पासवर्ड सेट करें' : 'Reset Password'}
      </Text>
      {errorMsg ? <AppAlert status="error" title={t('errors.genericTitle')} description={errorMsg} /> : null}
      <form onSubmit={handleSubmit} noValidate>
        <Stack gap="3.5">
          <TextField
            name="reset-identifier"
            label={tAuth('loginIdOrEmailLabel')}
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            required
          />
          <OTPInput label={tAuth('otpLabel')} value={otp} onChange={setOtp} helperText={tAuth('mockOtpNotice')} required />
          <TextField
            name="reset-new-password"
            type="password"
            label={locale === 'hi' ? 'नया पासवर्ड (न्यूनतम 8 अक्षर)' : 'New Password (min 8 chars)'}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
          />
          <TextField
            name="reset-confirm-password"
            type="password"
            label={locale === 'hi' ? 'पासवर्ड की पुष्टि करें' : 'Confirm Password'}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
          />
          <AppButton type="submit" variant="primary" loading={busy} startIcon={<LuLock size={16} />}>
            {locale === 'hi' ? 'पासवर्ड अपडेट करें' : 'Update Password'}
          </AppButton>
        </Stack>
      </form>
    </Stack>
  );
}

export function ActivateAccountView({ initialLoginId = '' }: { initialLoginId?: string }) {
  const navigate = useNavigate();
  const locale = useLocale() as AppLocale;
  const t = useTranslations();
  const tAuth = useTranslations('auth');
  const mockLogin = useAuthStore((state) => state.mockLogin);

  const [loginId, setLoginId] = useState(initialLoginId);
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleActivate = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!loginId.trim()) {
      setErrorMsg(t('validation.required'));
      return;
    }
    if (!/^\d{6}$/.test(otp)) {
      setErrorMsg(t('validation.invalidOtp'));
      return;
    }
    if (newPassword.length < 8) {
      setErrorMsg(locale === 'hi' ? 'पासवर्ड कम से कम 8 अक्षरों का होना चाहिए।' : 'Password must be at least 8 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMsg(locale === 'hi' ? 'पासवर्ड मेल नहीं खाते।' : 'Passwords do not match.');
      return;
    }

    setBusy(true);
    try {
      const res = await authService.activateAccount({
        loginId: loginId.trim().toUpperCase(),
        otp,
        newPassword,
        confirmPassword,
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
      <HStack justifyContent="space-between" alignItems="center">
        <Text as="h2" textStyle="heading3">
          {tAuth('activateAccountLink')}
        </Text>
        <Link to={ROUTES.AUTH.LOGIN} style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '0.875rem', fontWeight: 600, color: '#075A95' }}>
          <LuArrowLeft size={14} />
          <span>{tAuth('backToLogin')}</span>
        </Link>
      </HStack>

      <AppAlert
        status="info"
        title={locale === 'hi' ? 'खाता सक्रियण प्रक्रिया' : 'Official Account Activation'}
        description={
          locale === 'hi'
            ? 'प्राधिकृत अधिकारी द्वारा बनाई गई लॉगिन आईडी, सिम्युलेटेड OTP (123456) और अपना व्यक्तिगत पासवर्ड दर्ज कर खाता सक्रिय करें।'
            : 'Verify your assigned Login ID with simulated OTP (123456) and set your personal password to activate your account.'
        }
      />

      {errorMsg ? <AppAlert status="error" title={t('errors.genericTitle')} description={errorMsg} /> : null}

      <form onSubmit={handleActivate} noValidate>
        <Stack gap="3.5">
          <TextField
            name="activate-login-id"
            label={tAuth('loginIdOrEmailLabel')}
            placeholder="UMARWADA-SACH-01"
            value={loginId}
            onChange={(e) => setLoginId(e.target.value)}
            required
          />
          <OTPInput label={tAuth('otpLabel')} value={otp} onChange={setOtp} helperText={tAuth('mockOtpNotice')} required />
          <TextField
            name="activate-new-password"
            type="password"
            label={locale === 'hi' ? 'व्यक्तिगत पासवर्ड सेट करें (न्यूनतम 8 अक्षर)' : 'Set Personal Password (min 8 chars)'}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
          />
          <TextField
            name="activate-confirm-password"
            type="password"
            label={locale === 'hi' ? 'पासवर्ड की पुष्टि करें' : 'Confirm Password'}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
          />
          <AppButton
            type="submit"
            variant="primary"
            size="lg"
            loading={busy}
            startIcon={<LuKeyRound size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} />}
            fullWidth
          >
            {locale === 'hi' ? 'खाता सक्रिय करें और डैशबोर्ड खोलें' : 'Activate Account & Go to Dashboard'}
          </AppButton>
        </Stack>
      </form>
    </Stack>
  );
}
