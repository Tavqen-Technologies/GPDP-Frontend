import { zodResolver } from '@hookform/resolvers/zod';
import { Badge, Box, chakra, HStack, SimpleGrid, Stack, Text } from '@chakra-ui/react';
import { useQuery } from '@tanstack/react-query';
import { LuArrowLeft, LuArrowRight, LuBriefcase, LuCircleCheck, LuEye, LuEyeOff, LuKeyRound, LuMail, LuSend, LuUserPlus } from 'react-icons/lu';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useLocale, useTranslations } from '@/i18n/I18nContext';
import { Suspense, useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';
import { AppAlert } from '@/components/feedback/alert';
import { MobileNumberField } from '@/components/forms/mobile-number-field';
import { SelectField } from '@/components/forms/select-field';
import { TextField } from '@/components/forms/text-field';
import { TextareaField } from '@/components/forms/textarea-field';
import { AppButton } from '@/components/ui/button';
import { OTPInput } from '@/components/ui/otp-input';
import { LOCAL_SERVICE_CATEGORY_LABELS } from '@/constants/citizen.constants';
import { ROUTES } from '@/config/routes.config';
import { getWardsForPanchayat, PANCHAYAT_VILLAGES } from '@/mocks/data/panchayats';
import { useMocksReady } from '@/mocks/MockProvider';
import { API_ENDPOINTS } from '@/services/api/endpoints';
import { AppApiError } from '@/services/api/errors';
import { apiPatch } from '@/services/api/request';
import { useAuthStore } from '@/store';
import { ICON_SIZES, ICON_STROKE_WIDTH } from '@/theme';
import type { AppLocale, LocalServiceCategory } from '@/types';
import { sanitizeRedirectPath } from '@/utils/routes';
import { userService } from '@/features/user-management/services/user.service';
import { authService } from '../services/auth.service';

const registrationSchema = z
  .object({
    fullName: z.string().trim().min(2, 'validation.minLength').max(100),
    mobile: z.string().trim().regex(/^[6-9]\d{9}$/, 'validation.invalidMobile'),
    email: z.string().trim().email('validation.invalidEmail'),
    preferredLocale: z.enum(['hi', 'en']),
    state: z.string().trim().min(2, 'validation.required'),
    district: z.string().trim().min(2, 'validation.required'),
    block: z.string().trim().min(2, 'validation.required'),
    panchayatId: z.string().trim().min(1, 'validation.required'),
    village: z.string().trim().min(2, 'validation.required'),
    wardNumber: z.string().trim().min(1, 'validation.required'),
    address: z.string().trim().min(4, 'validation.minLength').max(250),
    password: z.string().min(8, 'validation.minLength').max(100),
    confirmPassword: z.string().min(8, 'validation.minLength').max(100),
    businessName: z.string().trim().optional(),
    businessCategory: z.string().trim().optional(),
    consentAccepted: z.boolean().refine((val) => val === true, { message: 'validation.required' }),
  })
  .refine((vals) => vals.password === vals.confirmPassword, {
    path: ['confirmPassword'],
    message: 'auth.passwordMismatchError',
  });

type RegistrationValues = z.infer<typeof registrationSchema>;

function RegistrationFlowInner() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const locale = useLocale() as AppLocale;
  const t = useTranslations();
  const tAuth = useTranslations('auth');
  const tCommon = useTranslations('common');
  const mocksReady = useMocksReady();
  const mockLogin = useAuthStore((state) => state.mockLogin);

  const initialType =
    searchParams?.get('type') === 'business' ? 'BUSINESS_OWNER' : 'CITIZEN';
  const intendedRedirect = sanitizeRedirectPath(
    searchParams?.get('redirect'),
    ROUTES.CITIZEN.ROOT,
  );

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [regType, setRegType] = useState<'CITIZEN' | 'BUSINESS_OWNER'>(initialType);
  const [otpSent, setOtpSent] = useState(false);
  const [mobileOtp, setMobileOtp] = useState('');
  const [emailOtpSent, setEmailOtpSent] = useState(false);
  const [emailOtp, setEmailOtp] = useState('');
  const [countdown, setCountdown] = useState(0);
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [businessSubmitted, setBusinessSubmitted] = useState<{
    loginId: string;
    businessName: string;
  } | null>(null);

  const panchayatsQuery = useQuery({
    queryKey: ['public', 'panchayats'],
    queryFn: () => userService.listPanchayats(),
    enabled: mocksReady,
  });

  const panchayats = panchayatsQuery.data?.data.items ?? [];

  const {
    register,
    control,
    watch,
    setValue,
    trigger,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegistrationValues>({
    resolver: zodResolver(registrationSchema),
    mode: 'onTouched',
    defaultValues: {
      fullName: '',
      mobile: '',
      email: '',
      preferredLocale: locale,
      state: locale === 'hi' ? 'मध्य प्रदेश' : 'Madhya Pradesh',
      district: locale === 'hi' ? 'बालाघाट' : 'Balaghat',
      block: locale === 'hi' ? 'उमरवाड़ा' : 'Umarwada',
      panchayatId: 'GP-001',
      village: 'Umarwada',
      wardNumber: '04',
      address: '',
      password: '',
      confirmPassword: '',
      businessName: '',
      businessCategory: 'REPAIR',
      consentAccepted: false,
    },
  });

  const watchedMobile = watch('mobile');
  const watchedEmail = watch('email');
  const watchedPanchayatId = watch('panchayatId');

  const selectedPanchayat =
    panchayats.find((p) => p.id === watchedPanchayatId) ?? panchayats[0];
  const wardOptions = getWardsForPanchayat(selectedPanchayat).map((w) => ({
    value: w.number,
    label: locale === 'hi' ? w.labelHi : w.labelEn,
  }));
  const villageOptions = (
    PANCHAYAT_VILLAGES[watchedPanchayatId] ?? [selectedPanchayat?.shortName || 'Umarwada']
  ).map((v) => ({ value: v, label: v }));

  useEffect(() => {
    if (countdown <= 0) return;
    const timer = window.setInterval(() => {
      setCountdown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [countdown]);

  const handleNextStep = async () => {
    setServerError(null);
    if (step === 1) {
      const ok = await trigger(['fullName', 'mobile', 'email', 'preferredLocale']);
      if (!ok) return;
      setStep(2);
      return;
    }
    if (step === 2) {
      const ok = await trigger(['state', 'district', 'block', 'panchayatId', 'village', 'wardNumber', 'address']);
      if (!ok) return;
      setStep(3);
    }
  };

  const handleSendMobileOtp = async () => {
    setServerError(null);
    const clean = (watchedMobile ?? '').replace(/\D/g, '');
    if (!/^[6-9]\d{9}$/.test(clean)) {
      setServerError(t('validation.invalidMobile'));
      return;
    }
    try {
      await authService.sendOtp({
        mobile: clean,
        flow: regType === 'BUSINESS_OWNER' ? 'BUSINESS' : 'CITIZEN',
      });
      setOtpSent(true);
      setCountdown(30);
    } catch (error) {
      setServerError(error instanceof AppApiError ? t(error.messageKey) : t('errors.genericDescription'));
    }
  };

  const handleSendEmailOtp = () => {
    setServerError(null);
    if (!watchedEmail || !watchedEmail.includes('@')) {
      setServerError(t('validation.invalidEmail'));
      return;
    }
    setEmailOtpSent(true);
  };

  const onSubmit = async (values: RegistrationValues) => {
    setServerError(null);
    if (!/^\d{6}$/.test(mobileOtp)) {
      setServerError(
        locale === 'hi'
          ? 'कृपया 6 अंकों का मोबाइल OTP सत्यापित करें।'
          : 'Please enter the 6-digit mobile OTP.',
      );
      return;
    }
    if (!/^\d{6}$/.test(emailOtp)) {
      setServerError(
        locale === 'hi'
          ? 'कृपया 6 अंकों का ईमेल OTP सत्यापित करें।'
          : 'Please enter the 6-digit email OTP.',
      );
      return;
    }
    if (regType === 'BUSINESS_OWNER' && (!values.businessName || values.businessName.trim().length < 2)) {
      setServerError(locale === 'hi' ? 'कृपया व्यवसाय का नाम दर्ज करें।' : 'Please enter your business name.');
      return;
    }

    try {
      // Optional verification checks against documented /auth/register/verify-* endpoints
      await authService.verifyRegistrationPhone({ mobile: values.mobile, otp: mobileOtp });
      await authService.verifyRegistrationEmail({ email: values.email, otp: emailOtp });

      const res = await authService.register({
        registrationType: regType,
        fullName: values.fullName,
        mobile: values.mobile,
        email: values.email,
        otp: mobileOtp,
        emailOtp,
        state: values.state,
        district: values.district,
        block: values.block,
        panchayatId: values.panchayatId,
        village: values.village,
        wardNumber: values.wardNumber,
        address: values.address,
        consentAccepted: values.consentAccepted,
        preferredLocale: values.preferredLocale,
        businessName: values.businessName,
        businessCategory: values.businessCategory,
        password: values.password,
        confirmPassword: values.confirmPassword,
      });

      if (res.data.requiresVerification) {
        setBusinessSubmitted({
          loginId: res.data.user.loginId,
          businessName: res.data.user.fullName,
        });
        return;
      }

      mockLogin({
        user: res.data.user,
        role: res.data.user.role,
        sessionId: res.data.sessionId,
        expiresAt: res.data.expiresAt,
      });

      // Documented post-registration profile sync via PATCH /me/profile
      await apiPatch(
        API_ENDPOINTS.ME.PROFILE_UPDATE,
        {
          fullName: values.fullName,
          wardNumber: values.wardNumber,
          preferredLocale: values.preferredLocale,
        },
        { headers: { 'x-mock-user-id': res.data.user.id } },
      ).catch(() => undefined);

      navigate(intendedRedirect || res.data.redirectTo || ROUTES.CITIZEN.ROOT);
    } catch (error) {
      if (error instanceof AppApiError) {
        setServerError(t.has(error.messageKey) ? t(error.messageKey) : error.message);
      } else {
        setServerError(t('errors.genericDescription'));
      }
    }
  };

  if (businessSubmitted) {
    return (
      <Stack gap="4">
        <HStack gap="2" color="#19663D">
          <LuCircleCheck size={24} strokeWidth={ICON_STROKE_WIDTH} />
          <Text as="h2" textStyle="heading3">
            {locale === 'hi' ? 'व्यवसाय पंजीकरण जमा किया गया' : 'Business Registration Submitted'}
          </Text>
        </HStack>
        <AppAlert
          status="info"
          title={`${locale === 'hi' ? 'लॉगिन आईडी' : 'Generated Login ID'}: ${businessSubmitted.loginId}`}
          description={
            locale === 'hi'
              ? 'आपका खाता ग्राम पंचायत सचिव द्वारा सत्यापन के लिए लंबित है। सत्यापन के बाद आप लॉगिन कर सकेंगे।'
              : 'Your business account is now pending verification by the Gram Panchayat Sachiv. You will be able to access your dashboard once verified.'
          }
        />
        <HStack gap="3" flexWrap="wrap">
          <AppButton variant="primary" onClick={() => navigate(ROUTES.AUTH.LOGIN)}>
            {tAuth('backToLogin')}
          </AppButton>
          <AppButton variant="outline" onClick={() => navigate(ROUTES.HOME)}>
            {tCommon('goHome')}
          </AppButton>
        </HStack>
      </Stack>
    );
  }

  const stepsMeta = [
    { num: 1 as const, hi: 'व्यक्तिगत विवरण', en: 'Personal Info' },
    { num: 2 as const, hi: 'पंचायत विवरण', en: 'Panchayat Info' },
    { num: 3 as const, hi: 'खाता सत्यापन', en: 'Verification' },
  ];

  return (
    <Stack gap="4">
      <HStack justifyContent="space-between" alignItems="center" flexWrap="wrap" gap="2">
        <Stack gap="0.5">
          <Text as="h2" textStyle="heading3">
            {regType === 'BUSINESS_OWNER'
              ? locale === 'hi'
                ? 'व्यवसाय स्वामी पंजीकरण'
                : 'Business Owner Registration'
              : tAuth('registerCitizenAction')}
          </Text>
          <Text textStyle="bodySmall" color="fg.muted">
            {locale === 'hi'
              ? 'सरल 3 चरणों में अपना पंचायत नागरिक खाता बनाएं।'
              : 'Complete your citizen registration in 3 simple steps.'}
          </Text>
        </Stack>
        <Link
          to={ROUTES.AUTH.LOGIN}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            fontSize: '0.875rem',
            fontWeight: 600,
            color: '#075A95',
          }}
        >
          <LuArrowLeft size={15} />
          <span>{tAuth('backToLogin')}</span>
        </Link>
      </HStack>

      {/* 3-Step Visual Progress Indicator */}
      <SimpleGrid columns={3} gap="2">
        {stepsMeta.map((item) => {
          const isCurrent = step === item.num;
          const isDone = step > item.num;
          return (
            <Box
              key={item.num}
              p="2.5"
              borderRadius="12px"
              borderWidth="1px"
              borderColor={isCurrent ? '#075A95' : isDone ? '#19663D' : '#D7E1EB'}
              bg={isCurrent ? '#E4F3FF' : isDone ? '#E4F6EB' : '#F6FAFD'}
              textAlign="center"
            >
              <Badge
                bg={isCurrent ? '#075A95' : isDone ? '#19663D' : '#D7E1EB'}
                color={isCurrent || isDone ? '#FFFFFF' : '#344553'}
                borderRadius="full"
                size="sm"
                mb="1"
              >
                {item.num}
              </Badge>
              <Text fontSize="xs" fontWeight="700" color="#191D20">
                {locale === 'hi' ? item.hi : item.en}
              </Text>
            </Box>
          );
        })}
      </SimpleGrid>

      <HStack gap="2" bg="#F6FAFD" p="1" borderRadius="12px" borderWidth="1px" borderColor="#D7E1EB">
        <Box flex="1">
          <AppButton
            type="button"
            size="sm"
            fullWidth
            variant={regType === 'CITIZEN' ? 'primary' : 'ghost'}
            startIcon={<LuUserPlus size={15} />}
            onClick={() => setRegType('CITIZEN')}
          >
            {locale === 'hi' ? 'नागरिक' : 'Citizen'}
          </AppButton>
        </Box>
        <Box flex="1">
          <AppButton
            type="button"
            size="sm"
            fullWidth
            variant={regType === 'BUSINESS_OWNER' ? 'primary' : 'ghost'}
            startIcon={<LuBriefcase size={15} />}
            onClick={() => setRegType('BUSINESS_OWNER')}
          >
            {locale === 'hi' ? 'व्यवसाय स्वामी' : 'Business Owner'}
          </AppButton>
        </Box>
      </HStack>

      {serverError ? <AppAlert status="error" title={t('errors.genericTitle')} description={serverError} /> : null}

      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <Stack gap="4">
          {/* STEP 1 — PERSONAL INFORMATION */}
          {step === 1 ? (
            <Stack gap="3.5">
              <TextField
                label={tAuth('fullNameLabel')}
                placeholder={tAuth('fullNamePlaceholder')}
                required
                error={errors.fullName?.message ? t(errors.fullName.message) : undefined}
                {...register('fullName')}
              />
              <MobileNumberField
                label={tAuth('mobileLabel')}
                placeholder={tAuth('mobilePlaceholder')}
                required
                error={errors.mobile?.message ? t(errors.mobile.message) : undefined}
                {...register('mobile')}
              />
              <TextField
                type="email"
                label={locale === 'hi' ? 'ईमेल पता' : 'Email Address'}
                placeholder="citizen@example.com"
                required
                error={errors.email?.message ? t(errors.email.message) : undefined}
                {...register('email')}
              />
              <Controller
                control={control}
                name="preferredLocale"
                render={({ field }) => (
                  <SelectField
                    name={field.name}
                    label={locale === 'hi' ? 'पसंदीदा भाषा' : 'Preferred Language'}
                    value={field.value}
                    onChange={field.onChange}
                    options={[
                      { value: 'hi', label: 'हिन्दी (Hindi)' },
                      { value: 'en', label: 'English' },
                    ]}
                    required
                  />
                )}
              />

              {regType === 'BUSINESS_OWNER' ? (
                <SimpleGrid columns={{ base: 1, sm: 2 }} gap="3">
                  <TextField
                    label={locale === 'hi' ? 'व्यवसाय / दुकान का नाम' : 'Business / Shop Name'}
                    required
                    {...register('businessName')}
                  />
                  <Controller
                    control={control}
                    name="businessCategory"
                    render={({ field }) => (
                      <SelectField
                        name={field.name}
                        label={tCommon('category')}
                        value={field.value ?? 'REPAIR'}
                        onChange={field.onChange}
                        options={(Object.keys(LOCAL_SERVICE_CATEGORY_LABELS) as LocalServiceCategory[]).map(
                          (k) => ({
                            value: k,
                            label: LOCAL_SERVICE_CATEGORY_LABELS[k][locale],
                          }),
                        )}
                      />
                    )}
                  />
                </SimpleGrid>
              ) : null}

              <HStack justifyContent="flex-end" pt="2">
                <AppButton
                  type="button"
                  variant="primary"
                  endIcon={<LuArrowRight size={16} />}
                  onClick={() => void handleNextStep()}
                >
                  {locale === 'hi' ? 'अगला चरण' : 'Next Step'}
                </AppButton>
              </HStack>
            </Stack>
          ) : null}

          {/* STEP 2 — PANCHAYAT INFORMATION */}
          {step === 2 ? (
            <Stack gap="3.5">
              <SimpleGrid columns={{ base: 1, sm: 3 }} gap="3">
                <TextField
                  label={locale === 'hi' ? 'राज्य' : 'State'}
                  required
                  error={errors.state?.message ? t(errors.state.message) : undefined}
                  {...register('state')}
                />
                <TextField
                  label={locale === 'hi' ? 'जिला' : 'District'}
                  required
                  error={errors.district?.message ? t(errors.district.message) : undefined}
                  {...register('district')}
                />
                <TextField
                  label={locale === 'hi' ? 'ब्लॉक' : 'Block'}
                  required
                  error={errors.block?.message ? t(errors.block.message) : undefined}
                  {...register('block')}
                />
              </SimpleGrid>

              <SimpleGrid columns={{ base: 1, sm: 3 }} gap="3">
                <Controller
                  control={control}
                  name="panchayatId"
                  render={({ field }) => (
                    <SelectField
                      name={field.name}
                      label={tAuth('gramPanchayatLabel')}
                      value={field.value}
                      onChange={(val) => {
                        field.onChange(val);
                        const matched = panchayats.find((p) => p.id === val);
                        if (matched) {
                          setValue('village', PANCHAYAT_VILLAGES[matched.id]?.[0] ?? matched.shortName);
                          setValue('block', matched.block[locale]);
                          setValue('district', matched.district[locale]);
                          setValue('state', matched.state[locale]);
                        }
                      }}
                      options={
                        panchayats.length > 0
                          ? panchayats.map((p) => ({ value: p.id, label: p.name[locale] }))
                          : [{ value: 'GP-001', label: locale === 'hi' ? 'ग्राम पंचायत उमरवाड़ा' : 'Umarwada Gram Panchayat' }]
                      }
                      required
                    />
                  )}
                />
                <Controller
                  control={control}
                  name="village"
                  render={({ field }) => (
                    <SelectField
                      name={field.name}
                      label={locale === 'hi' ? 'गाँव' : 'Village'}
                      value={field.value}
                      onChange={field.onChange}
                      options={villageOptions}
                      required
                    />
                  )}
                />
                <Controller
                  control={control}
                  name="wardNumber"
                  render={({ field }) => (
                    <SelectField
                      name={field.name}
                      label={tAuth('wardLabel')}
                      value={field.value ?? '01'}
                      onChange={field.onChange}
                      options={wardOptions}
                      required
                    />
                  )}
                />
              </SimpleGrid>

              <TextareaField
                label={locale === 'hi' ? 'पूरा पता' : 'Address'}
                rows={2}
                required
                error={errors.address?.message ? t(errors.address.message) : undefined}
                {...register('address')}
              />

              <HStack justifyContent="space-between" pt="2">
                <AppButton
                  type="button"
                  variant="outline"
                  startIcon={<LuArrowLeft size={16} />}
                  onClick={() => setStep(1)}
                >
                  {locale === 'hi' ? 'पिछला चरण' : 'Previous'}
                </AppButton>
                <AppButton
                  type="button"
                  variant="primary"
                  endIcon={<LuArrowRight size={16} />}
                  onClick={() => void handleNextStep()}
                >
                  {locale === 'hi' ? 'अगला चरण' : 'Next Step'}
                </AppButton>
              </HStack>
            </Stack>
          ) : null}

          {/* STEP 3 — ACCOUNT VERIFICATION & PASSWORD */}
          {step === 3 ? (
            <Stack gap="3.5">
              <SimpleGrid columns={{ base: 1, sm: 2 }} gap="3">
                <Box position="relative">
                  <TextField
                    type={showPassword ? 'text' : 'password'}
                    label={locale === 'hi' ? 'पासवर्ड बनाएं (न्यूनतम 8 अक्षर)' : 'Create Password (min 8 chars)'}
                    placeholder="••••••••"
                    required
                    error={errors.password?.message ? t(errors.password.message) : undefined}
                    {...register('password')}
                  />
                  <chakra.button
                    type="button"
                    aria-label={showPassword ? tAuth('hidePassword') : tAuth('showPassword')}
                    onClick={() => setShowPassword((prev) => !prev)}
                    position="absolute"
                    right="12px"
                    top="36px"
                    color="#566779"
                    cursor="pointer"
                    p="1"
                  >
                    {showPassword ? <LuEyeOff size={16} /> : <LuEye size={16} />}
                  </chakra.button>
                </Box>
                <TextField
                  type={showPassword ? 'text' : 'password'}
                  label={locale === 'hi' ? 'पासवर्ड की पुष्टि करें' : 'Confirm Password'}
                  placeholder="••••••••"
                  required
                  error={errors.confirmPassword?.message ? t(errors.confirmPassword.message) : undefined}
                  {...register('confirmPassword')}
                />
              </SimpleGrid>

              <SimpleGrid columns={{ base: 1, md: 2 }} gap="3">
                <Box bg="#F6FAFD" p="3.5" borderRadius="14px" borderWidth="1px" borderColor="#D7E1EB">
                  <Stack gap="3">
                    <HStack justifyContent="space-between" flexWrap="wrap" gap="2">
                      <Text fontSize="sm" fontWeight="700" color="#191D20">
                        {locale === 'hi' ? 'मोबाइल OTP सत्यापन' : 'Mobile OTP Verification'}
                      </Text>
                      <AppButton
                        type="button"
                        size="sm"
                        variant="secondary"
                        disabled={countdown > 0}
                        startIcon={<LuSend size={14} />}
                        onClick={() => void handleSendMobileOtp()}
                      >
                        {countdown > 0 ? tAuth('resendIn', { seconds: countdown }) : tAuth('sendOtp')}
                      </AppButton>
                    </HStack>
                    {otpSent ? (
                      <OTPInput
                        label={tAuth('otpLabel')}
                        value={mobileOtp}
                        onChange={setMobileOtp}
                        required
                      />
                    ) : null}
                  </Stack>
                </Box>

                <Box bg="#F6FAFD" p="3.5" borderRadius="14px" borderWidth="1px" borderColor="#D7E1EB">
                  <Stack gap="3">
                    <HStack justifyContent="space-between" flexWrap="wrap" gap="2">
                      <Text fontSize="sm" fontWeight="700" color="#191D20">
                        {locale === 'hi' ? 'ईमेल OTP सत्यापन' : 'Email OTP Verification'}
                      </Text>
                      <AppButton
                        type="button"
                        size="sm"
                        variant="secondary"
                        startIcon={<LuMail size={14} />}
                        onClick={handleSendEmailOtp}
                      >
                        {locale === 'hi' ? 'ईमेल OTP भेजें' : 'Send Email OTP'}
                      </AppButton>
                    </HStack>
                    {emailOtpSent ? (
                      <OTPInput
                        label={locale === 'hi' ? '6 अंकों का ईमेल OTP' : '6-digit Email OTP'}
                        value={emailOtp}
                        onChange={setEmailOtp}
                        required
                      />
                    ) : null}
                  </Stack>
                </Box>
              </SimpleGrid>

              <label style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', fontSize: '0.875rem', color: '#344553' }}>
                <input type="checkbox" {...register('consentAccepted')} style={{ marginTop: '4px' }} />
                <span>
                  {locale === 'hi'
                    ? 'मैं प्लेटफ़ॉर्म गोपनीयता नीति से सहमत हूँ और पुष्टि करता/करती हूँ कि मेरी दर्ज जानकारी सही है (आधार या संवेदनशील पहचान दस्तावेज़ आवश्यक नहीं हैं)।'
                    : 'I accept the platform privacy policy and confirm my details are accurate (no Aadhaar or sensitive ID documents collected).'}
                </span>
              </label>
              {errors.consentAccepted ? (
                <Text fontSize="xs" color="#AE1633">
                  {t('validation.required')}
                </Text>
              ) : null}

              <HStack justifyContent="space-between" gap="3" flexWrap="wrap" pt="2">
                <AppButton
                  type="button"
                  variant="outline"
                  startIcon={<LuArrowLeft size={16} />}
                  onClick={() => setStep(2)}
                >
                  {locale === 'hi' ? 'पिछला चरण' : 'Previous'}
                </AppButton>
                <AppButton
                  type="submit"
                  variant="primary"
                  size="lg"
                  loading={isSubmitting}
                  startIcon={<LuKeyRound size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} />}
                >
                  {locale === 'hi' ? 'पंजीकरण पूर्ण करें' : 'Complete Registration'}
                </AppButton>
              </HStack>
            </Stack>
          ) : null}
        </Stack>
      </form>
    </Stack>
  );
}

export function RegistrationFlow() {
  return (
    <Suspense fallback={<Text>Loading...</Text>}>
      <RegistrationFlowInner />
    </Suspense>
  );
}
