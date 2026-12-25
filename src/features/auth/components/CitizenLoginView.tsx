import { Box, chakra, HStack, SimpleGrid, Stack, Text } from '@chakra-ui/react';
import { useEffect, useState } from 'react';
import { LuKeyRound, LuLock, LuUserPlus } from 'react-icons/lu';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { BrandLogo } from '@/components/common/BrandLogo';
import { AppButton } from '@/components/ui/button';
import { ROUTES } from '@/config/routes.config';
import { useLocale, useTranslations } from '@/i18n/I18nContext';
import { useAuthStore } from '@/store';
import { ICON_STROKE_WIDTH } from '@/theme';
import type { AppLocale } from '@/types';
import { getDashboardRoute } from '@/utils/authorization';
import { CitizenLoginFlow } from './CitizenLoginFlow';
import { CitizenPasswordLoginForm } from './CitizenPasswordLoginForm';

export function CitizenLoginView() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const locale = useLocale() as AppLocale;
  const tAuth = useTranslations('auth');
  const status = useAuthStore((state) => state.status);
  const authInitialized = useAuthStore((state) => state.authInitialized);
  const activeRole = useAuthStore((state) => state.activeRole);
  const [method, setMethod] = useState<'OTP' | 'PASSWORD'>('OTP');

  useEffect(() => {
    if (authInitialized && status === 'authenticated' && activeRole) {
      navigate(getDashboardRoute(activeRole), { replace: true });
    }
  }, [activeRole, authInitialized, navigate, status]);

  const redirectParam = searchParams.get('redirect');
  const registerHref = redirectParam
    ? `${ROUTES.AUTH.REGISTER}?redirect=${encodeURIComponent(redirectParam)}`
    : ROUTES.AUTH.REGISTER;

  return (
    <Stack gap={{ base: '3.5', md: '4' }}>
      {/* Centered Single Logo + Heading */}
      <Stack gap="2" alignItems="center" textAlign="center">
        <BrandLogo
          size="clamp(50px, 7.5dvh, 72px)"
          borderRadius="16px"
          borderColor="#DCE5EE"
          decorative
        />
        <Stack gap="0.5" pt="0.5">
          <Text
            as="h1"
            fontSize={{ base: '1.3125rem', md: '1.5rem' }}
            fontWeight="700"
            color="#0F3D6E"
            lineHeight="1.35"
          >
            {locale === 'hi' ? 'नागरिक लॉगिन' : 'Citizen Login'}
          </Text>
          <Text fontSize={{ base: '0.8125rem', md: '0.875rem' }} color="#64748B" lineHeight="1.45">
            {locale === 'hi'
              ? 'ग्राम पंचायत की नागरिक सेवाओं तक पहुँचें'
              : 'Sign in to access Gram Panchayat services'}
          </Text>
        </Stack>
      </Stack>

      {/* Two Authentication Method Tabs: Login with OTP / Login with Password */}
      <SimpleGrid
        columns={2}
        gap="1.5"
        bg="#EBF2F9"
        p="1"
        borderRadius="14px"
        borderWidth="1px"
        borderColor="#DCE5EE"
        role="tablist"
        aria-label={locale === 'hi' ? 'नागरिक लॉगिन माध्यम' : 'Citizen login method'}
      >
        <AppButton
          type="button"
          role="tab"
          aria-selected={method === 'OTP'}
          size="sm"
          fullWidth
          variant={method === 'OTP' ? 'primary' : 'ghost'}
          onClick={() => setMethod('OTP')}
          startIcon={<LuKeyRound size={15} strokeWidth={ICON_STROKE_WIDTH} />}
        >
          {locale === 'hi' ? 'ओटीपी से लॉगिन' : 'Login with OTP'}
        </AppButton>
        <AppButton
          type="button"
          role="tab"
          aria-selected={method === 'PASSWORD'}
          size="sm"
          fullWidth
          variant={method === 'PASSWORD' ? 'primary' : 'ghost'}
          onClick={() => setMethod('PASSWORD')}
          startIcon={<LuLock size={15} strokeWidth={ICON_STROKE_WIDTH} />}
        >
          {locale === 'hi' ? 'पासवर्ड से लॉगिन' : 'Login with Password'}
        </AppButton>
      </SimpleGrid>

      {/* Active Authentication Form Only */}
      {method === 'OTP' ? <CitizenLoginFlow embedded /> : <CitizenPasswordLoginForm />}

      {/* Compact New Citizen Registration Link */}
      <Box pt="1">
        <HStack gap="3" alignItems="center" mb="2.5">
          <Box flex="1" h="1px" bg="#E7EDF3" />
          <Text fontSize="xs" fontWeight="600" color="#64748B" px="1">
            {locale === 'hi' ? 'या' : 'or'}
          </Text>
          <Box flex="1" h="1px" bg="#E7EDF3" />
        </HStack>

        <Box
          asChild
          display="flex"
          alignItems="center"
          justifyContent="center"
          gap="2"
          w="full"
          minH="44px"
          px="4"
          borderRadius="12px"
          borderWidth="1.5px"
          borderColor="#0F3D6E"
          bg="#FFFFFF"
          color="#0F3D6E"
          fontSize="0.875rem"
          fontWeight="600"
          textDecoration="none"
          _hover={{ bg: '#EBF2F9' }}
        >
          <Link to={registerHref}>
            <LuUserPlus size={16} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
            <chakra.span>
              {tAuth.has('newCitizenRegister')
                ? tAuth('newCitizenRegister')
                : locale === 'hi'
                  ? 'नए नागरिक हैं? पंजीकरण करें'
                  : 'New Citizen? Register Now'}
            </chakra.span>
          </Link>
        </Box>
      </Box>
    </Stack>
  );
}
