import { zodResolver } from '@hookform/resolvers/zod';
import { chakra, HStack, Stack, Text } from '@chakra-ui/react';
import { LuEye, LuEyeOff, LuLock, LuLogIn, LuUser } from 'react-icons/lu';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslations } from '@/i18n/I18nContext';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { AppAlert } from '@/components/feedback/alert';
import { TextField } from '@/components/forms/text-field';
import { AppButton } from '@/components/ui/button';
import { ROUTES } from '@/config/routes.config';
import { AppApiError } from '@/services/api/errors';
import { useAuthStore } from '@/store';
import { ICON_SIZES, ICON_STROKE_WIDTH } from '@/theme';
import { getDashboardRoute } from '@/utils/authorization';
import { authService } from '../services/auth.service';

const officialLoginSchema = z.object({
  identifier: z.string().trim().min(3, 'validation.minLength').max(120),
  password: z.string().min(6, 'validation.minLength').max(100),
});

type OfficialLoginValues = z.infer<typeof officialLoginSchema>;

/**
 * Unified Official / Staff Login Form:
 * - Only User ID / Registered Email & Password + Show/Hide + Forgot Password + Secure Login.
 * - Role and Gram Panchayat are automatically identified on the auth layer.
 */
export function OfficialPasswordLoginForm() {
  const navigate = useNavigate();
  const t = useTranslations();
  const tAuth = useTranslations('auth');
  const mockLogin = useAuthStore((state) => state.mockLogin);

  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<OfficialLoginValues>({
    resolver: zodResolver(officialLoginSchema),
    defaultValues: { identifier: '', password: '' },
  });

  const onSubmit = async (values: OfficialLoginValues) => {
    setErrorMsg(null);
    try {
      const res = await authService.loginOfficial({
        identifier: values.identifier,
        password: values.password,
        loginMode: 'OFFICIAL',
      });

      const { user, sessionId, expiresAt, redirectTo } = res.data;
      mockLogin({ user, role: user.role, sessionId, expiresAt });
      navigate(redirectTo || getDashboardRoute(user.role));
    } catch (error) {
      if (error instanceof AppApiError) {
        const translated = t.has(error.messageKey) ? t(error.messageKey) : error.message;
        setErrorMsg(translated);
      } else {
        setErrorMsg(t('errors.genericDescription'));
      }
    }
  };

  return (
    <Stack gap="4">
      {errorMsg ? (
        <AppAlert status="error" title={tAuth('officialLogin')} description={errorMsg} />
      ) : null}

      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <Stack gap="4">
          <TextField
            label={tAuth('loginIdOrEmailLabel')}
            placeholder={tAuth('loginIdOrEmailPlaceholder')}
            autoComplete="username"
            size="lg"
            startElement={<LuUser size={16} strokeWidth={ICON_STROKE_WIDTH} color="#64748B" />}
            required
            error={errors.identifier?.message ? t(errors.identifier.message) : undefined}
            {...register('identifier')}
          />

          <Stack gap="1.5">
            <HStack justifyContent="space-between" alignItems="center">
              <Text fontSize="sm" fontWeight="semibold" color="#0F3D6E">
                {tAuth('passwordLabel')} *
              </Text>
              <Link
                to={ROUTES.AUTH.FORGOT_PASSWORD}
                style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#0F3D6E' }}
              >
                {tAuth('forgotPassword')}
              </Link>
            </HStack>

            <TextField
              type={showPassword ? 'text' : 'password'}
              placeholder={tAuth('passwordPlaceholder')}
              autoComplete="current-password"
              size="lg"
              startElement={<LuLock size={16} strokeWidth={ICON_STROKE_WIDTH} color="#64748B" />}
              endElement={
                <chakra.button
                  type="button"
                  aria-label={showPassword ? tAuth('hidePassword') : tAuth('showPassword')}
                  onClick={() => setShowPassword((prev) => !prev)}
                  color="#64748B"
                  cursor="pointer"
                  display="inline-flex"
                  alignItems="center"
                  justifyContent="center"
                  p="1"
                >
                  {showPassword ? <LuEyeOff size={18} /> : <LuEye size={18} />}
                </chakra.button>
              }
              error={errors.password?.message ? t(errors.password.message) : undefined}
              {...register('password')}
            />
          </Stack>

          <AppButton
            type="submit"
            variant="primary"
            size="lg"
            loading={isSubmitting}
            startIcon={<LuLogIn size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} />}
            fullWidth
          >
            {tAuth('signInOfficial')}
          </AppButton>
        </Stack>
      </form>
    </Stack>
  );
}
