import { Stack, Text } from '@chakra-ui/react';
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { BrandLogo } from '@/components/common/BrandLogo';
import { useLocale } from '@/i18n/I18nContext';
import { useAuthStore } from '@/store';
import type { AppLocale } from '@/types';
import { getDashboardRoute } from '@/utils/authorization';
import { OfficialPasswordLoginForm } from './OfficialPasswordLoginForm';

export function OfficialLoginView() {
  const navigate = useNavigate();
  const locale = useLocale() as AppLocale;
  const status = useAuthStore((state) => state.status);
  const authInitialized = useAuthStore((state) => state.authInitialized);
  const activeRole = useAuthStore((state) => state.activeRole);

  useEffect(() => {
    if (authInitialized && status === 'authenticated' && activeRole) {
      navigate(getDashboardRoute(activeRole), { replace: true });
    }
  }, [activeRole, authInitialized, navigate, status]);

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
            {locale === 'hi' ? 'अधिकारी / कर्मचारी लॉगिन' : 'Official / Staff Login'}
          </Text>
          <Text fontSize={{ base: '0.8125rem', md: '0.875rem' }} color="#64748B" lineHeight="1.45">
            {locale === 'hi'
              ? 'केवल अधिकृत पंचायत एवं प्लेटफ़ॉर्म अधिकारियों के लिए'
              : 'Authorized Panchayat & Platform officials'}
          </Text>
        </Stack>
      </Stack>

      {/* Single Unified Official Form (User ID/Email + Password + Forgot + Secure Login) */}
      <OfficialPasswordLoginForm />
    </Stack>
  );
}
