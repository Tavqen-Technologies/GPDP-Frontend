import { Box, chakra, Flex, HStack, SimpleGrid, Stack, Text } from '@chakra-ui/react';
import { useEffect } from 'react';
import { LuArrowRight, LuLandmark, LuUsers } from 'react-icons/lu';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { BrandLogo } from '@/components/common/BrandLogo';
import { ROUTES } from '@/config/routes.config';
import { useLocale } from '@/i18n/I18nContext';
import { useAuthStore } from '@/store';
import { ICON_STROKE_WIDTH, JIVNARA_SHADOWS } from '@/theme';
import type { AppLocale } from '@/types';
import { getDashboardRoute } from '@/utils/authorization';

export function UserTypeSelectionView() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const locale = useLocale() as AppLocale;
  const status = useAuthStore((state) => state.status);
  const authInitialized = useAuthStore((state) => state.authInitialized);
  const activeRole = useAuthStore((state) => state.activeRole);

  useEffect(() => {
    if (authInitialized && status === 'authenticated' && activeRole) {
      navigate(getDashboardRoute(activeRole), { replace: true });
    }
  }, [activeRole, authInitialized, navigate, status]);

  const redirectQuery = searchParams.get('redirect');
  const buildRoute = (base: string) =>
    redirectQuery ? `${base}?redirect=${encodeURIComponent(redirectQuery)}` : base;

  const options = [
    {
      id: 'citizen' as const,
      href: buildRoute(ROUTES.AUTH.CITIZEN_LOGIN),
      icon: LuUsers,
      accentColor: '#E65100',
      iconBg: '#FFF5EB',
      hoverBg: '#FFF2E6',
      hoverBorder: '#E65100',
      iconBorder: '#F5C496',
      title: locale === 'hi' ? 'नागरिक' : 'Citizen',
      description:
        locale === 'hi'
          ? 'शिकायत, योजनाएं, सूचनाएं व ग्राम सभा सेवाएं देखें।'
          : 'Access services, complaints, notices and works.',
    },
    {
      id: 'official' as const,
      href: buildRoute(ROUTES.AUTH.OFFICIAL_LOGIN),
      icon: LuLandmark,
      accentColor: '#0F3D6E',
      iconBg: '#EBF2F9',
      hoverBg: '#EBF2F9',
      hoverBorder: '#0F3D6E',
      iconBorder: '#CBDCEB',
      title: locale === 'hi' ? 'अधिकारी / कर्मचारी' : 'Official / Staff',
      description:
        locale === 'hi'
          ? 'पंचायत प्रशासन व अपने सौंपे गए कार्यों का प्रबंधन करें।'
          : 'Manage Panchayat administration & duties.',
    },
  ];

  return (
    <Stack
      alignItems="center"
      textAlign="center"
      w="full"
      style={{ gap: 'clamp(14px, 2.2dvh, 22px)' }}
    >
      {/* Logo + Portal Name */}
      <Stack alignItems="center" style={{ gap: 'clamp(8px, 1.4dvh, 14px)' }}>
        <BrandLogo
          size="clamp(52px, 8.5dvh, 80px)"
          borderRadius="18px"
          borderColor="#DCE5EE"
          decorative
        />
        <Text
          as="p"
          fontSize={{ base: '0.95rem', md: '1.05rem' }}
          fontWeight="700"
          color="#0F3D6E"
          lineHeight="1.35"
        >
          {locale === 'hi' ? 'डिजिटल ग्राम पंचायत' : 'Digital Gram Panchayat'}
        </Text>
        <HStack gap="1.5" aria-hidden="true">
          <Box w="30px" h="3px" borderRadius="full" bg="#E65100" />
          <Box w="30px" h="3px" borderRadius="full" bg="#DCE5EE" />
          <Box w="30px" h="3px" borderRadius="full" bg="#138808" />
        </HStack>
      </Stack>

      {/* Selection Heading */}
      <Stack gap="1">
        <Text
          as="h1"
          fontSize={{ base: '1.3125rem', sm: '1.5rem', md: '1.75rem' }}
          fontWeight="700"
          color="#0F3D6E"
          lineHeight="1.35"
        >
          {locale === 'hi' ? 'लॉगिन का प्रकार चुनें' : 'Select Your Login Type'}
        </Text>
      </Stack>

      {/* Exactly Two Equal-Sized Selection Cards */}
      <SimpleGrid
        columns={{ base: 1, sm: 2 }}
        gap={{ base: '3.5', md: '5' }}
        w="full"
        maxW="620px"
        justifyItems="center"
      >
        {options.map((card) => {
          const IconComp = card.icon;
          return (
            <chakra.button
              key={card.id}
              type="button"
              data-testid={`user-type-${card.id}`}
              onClick={() => navigate(card.href)}
              display="flex"
              flexDirection={{ base: 'row', sm: 'column' }}
              justifyContent={{ base: 'space-between', sm: 'center' }}
              alignItems="center"
              textAlign={{ base: 'left', sm: 'center' }}
              gap={{ base: '3.5', sm: '3' }}
              w="full"
              maxW={{ base: 'full', sm: '295px' }}
              minH={{ base: '96px', sm: '164px', md: '172px' }}
              bg="#FFFFFF"
              borderWidth="1.5px"
              borderColor="#DCE5EE"
              borderRadius="18px"
              boxShadow={JIVNARA_SHADOWS.cardAndKpi}
              px={{ base: '4', sm: '5' }}
              py={{ base: '3.5', sm: '5' }}
              cursor="pointer"
              transition="all 160ms ease"
              _hover={{
                bg: card.hoverBg,
                borderColor: card.hoverBorder,
                transform: 'translateY(-2px)',
              }}
              _focusVisible={{
                outline: '3px solid #0F3D6E',
                outlineOffset: '3px',
              }}
            >
              <HStack gap="3.5" alignItems="center" flexDir={{ base: 'row', sm: 'column' }} w="full">
                <Flex
                  alignItems="center"
                  justifyContent="center"
                  w={{ base: '52px', md: '60px' }}
                  h={{ base: '52px', md: '60px' }}
                  borderRadius="16px"
                  bg={card.iconBg}
                  color={card.accentColor}
                  borderWidth="1px"
                  borderColor={card.iconBorder}
                  flexShrink={0}
                >
                  <IconComp size={32} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
                </Flex>

                <Stack gap="1" alignItems={{ base: 'flex-start', sm: 'center' }}>
                  <Text
                    fontSize={{ base: '1.05rem', md: '1.2rem' }}
                    fontWeight="700"
                    color="#0F3D6E"
                    lineHeight="1.3"
                  >
                    {card.title}
                  </Text>
                  <Text fontSize={{ base: '0.8125rem', md: '0.875rem' }} color="#64748B" lineHeight="1.45">
                    {card.description}
                  </Text>
                </Stack>
              </HStack>

              <Box display={{ base: 'flex', sm: 'none' }} color={card.accentColor} flexShrink={0}>
                <LuArrowRight size={18} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
              </Box>
            </chakra.button>
          );
        })}
      </SimpleGrid>
    </Stack>
  );
}
