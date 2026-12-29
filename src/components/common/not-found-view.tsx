import { Badge, Box, Center, HStack, Stack, Text } from '@chakra-ui/react';
import { LuArrowLeft, LuHouse, LuSearchX } from 'react-icons/lu';
import { useNavigate } from 'react-router-dom';
import { AppBackground } from '@/components/common/AppBackground';
import { BrandLogo } from '@/components/common/BrandLogo';
import { AppButton } from '@/components/ui/button';
import { ROUTES } from '@/config/routes.config';
import { useLocale, useTranslations } from '@/i18n/I18nContext';
import { useAuthStore } from '@/store';
import { ICON_STROKE_WIDTH, JIVNARA_SHADOWS } from '@/theme';
import { ROLE_DASHBOARD_MAP } from '@/utils/authorization';

export function NotFoundView() {
  const navigate = useNavigate();
  const locale = useLocale();
  const tErrors = useTranslations('errors');
  const activeRole = useAuthStore((state) => state.activeRole);
  const status = useAuthStore((state) => state.status);

  const dashboardHref =
    status === 'authenticated' && activeRole ? ROLE_DASHBOARD_MAP[activeRole] : ROUTES.AUTH.LOGIN;

  return (
    <Center minH="100dvh" className="gpdp-app-bg-host" p={{ base: '4', md: '6' }}>
      <AppBackground variant="compact" />
      <Box
        className="gpdp-app-bg-content"
        maxW="lg"
        w="full"
        bg="#FFFFFF"
        borderWidth="1px"
        borderColor="#DCE5EE"
        borderRadius="20px"
        p={{ base: '6', md: '8' }}
        boxShadow={JIVNARA_SHADOWS.cardAndKpi}
        textAlign="center"
      >
        <Stack gap="4" alignItems="center">
          <BrandLogo size="56px" />
          <Badge bg="#FFF5EB" color="#E65100" px="3" py="1" borderRadius="full" fontWeight="700">
            <HStack gap="1.5">
              <LuSearchX size={14} strokeWidth={ICON_STROKE_WIDTH} />
              <span>404 • {locale === 'hi' ? 'पृष्ठ नहीं मिला' : 'Page Not Found'}</span>
            </HStack>
          </Badge>
          <Text as="h1" fontSize={{ base: '1.35rem', md: '1.65rem' }} fontWeight="700" color="#0F3D6E">
            {tErrors('notFoundTitle')}
          </Text>
          <Text fontSize="sm" color="#64748B" lineHeight="1.6">
            {tErrors('notFoundDescription')}
          </Text>
          <HStack gap="3" flexWrap="wrap" justifyContent="center" pt="2">
            <AppButton
              variant="outline"
              onClick={() => navigate(-1)}
              startIcon={<LuArrowLeft size={16} strokeWidth={ICON_STROKE_WIDTH} />}
            >
              {locale === 'hi' ? 'वापस जाएं' : 'Go Back'}
            </AppButton>
            <AppButton
              variant="primary"
              onClick={() => navigate(dashboardHref, { replace: true })}
              startIcon={<LuHouse size={16} strokeWidth={ICON_STROKE_WIDTH} />}
            >
              {status === 'authenticated' && activeRole
                ? locale === 'hi'
                  ? 'डैशबोर्ड पर जाएं'
                  : 'Go to Dashboard'
                : locale === 'hi'
                  ? 'लॉगिन पर जाएं'
                  : 'Go to Login'}
            </AppButton>
          </HStack>
        </Stack>
      </Box>
    </Center>
  );
}
