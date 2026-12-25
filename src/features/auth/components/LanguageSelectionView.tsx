import { Box, chakra, Flex, HStack, SimpleGrid, Stack, Text } from '@chakra-ui/react';
import { useEffect } from 'react';
import { LuArrowRight, LuCheck } from 'react-icons/lu';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { BrandLogo } from '@/components/common/BrandLogo';
import { AppButton } from '@/components/ui/button';
import { ROUTES } from '@/config/routes.config';
import { persistLocalePreference } from '@/i18n/locale-helper';
import { useAuthStore, usePreferenceStore } from '@/store';
import { ICON_STROKE_WIDTH, JIVNARA_SHADOWS } from '@/theme';
import type { AppLocale } from '@/types';
import { getDashboardRoute } from '@/utils/authorization';

interface LanguageCardOption {
  code: AppLocale;
  badgeText: string;
  title: string;
  subtitle: string;
}

const LANGUAGE_OPTIONS: readonly LanguageCardOption[] = [
  {
    code: 'hi',
    badgeText: 'अ',
    title: 'हिन्दी',
    subtitle: 'हिन्दी में जारी रखें',
  },
  {
    code: 'en',
    badgeText: 'A',
    title: 'English',
    subtitle: 'Continue in English',
  },
];

export function LanguageSelectionView() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const status = useAuthStore((state) => state.status);
  const authInitialized = useAuthStore((state) => state.authInitialized);
  const activeRole = useAuthStore((state) => state.activeRole);
  const selectedLocale = usePreferenceStore((state) => state.locale);

  useEffect(() => {
    if (authInitialized && status === 'authenticated' && activeRole) {
      navigate(getDashboardRoute(activeRole), { replace: true });
    }
  }, [activeRole, authInitialized, navigate, status]);

  const handleSelectOption = (localeCode: AppLocale) => {
    persistLocalePreference(localeCode);
  };

  const handleContinue = () => {
    persistLocalePreference(selectedLocale);
    const redirectParam = searchParams.get('redirect');
    const target = redirectParam
      ? `${ROUTES.AUTH.LOGIN}?redirect=${encodeURIComponent(redirectParam)}`
      : ROUTES.AUTH.LOGIN;
    navigate(target);
  };

  return (
    <Stack
      alignItems="center"
      textAlign="center"
      w="full"
      style={{ gap: 'clamp(14px, 2.4dvh, 24px)' }}
    >
      {/* Centered GPDP Logo + Portal Name */}
      <Stack alignItems="center" style={{ gap: 'clamp(8px, 1.5dvh, 14px)' }}>
        <BrandLogo
          size="clamp(54px, 9dvh, 84px)"
          borderRadius="18px"
          borderColor="#DCE5EE"
          decorative
        />
        <Text
          as="p"
          fontSize={{ base: '1rem', md: '1.125rem' }}
          fontWeight="700"
          color="#0F3D6E"
          lineHeight="1.35"
        >
          {selectedLocale === 'hi' ? 'डिजिटल ग्राम पंचायत' : 'Digital Gram Panchayat'}
        </Text>
        <HStack gap="1.5" aria-hidden="true">
          <Box w="30px" h="3px" borderRadius="full" bg="#E65100" />
          <Box w="30px" h="3px" borderRadius="full" bg="#DCE5EE" />
          <Box w="30px" h="3px" borderRadius="full" bg="#138808" />
        </HStack>
      </Stack>

      {/* Bilingual Selection Heading */}
      <Stack gap="1" alignItems="center">
        <Text
          as="h1"
          fontSize={{ base: 'clamp(1.25rem, 4.6vw, 1.45rem)', md: 'clamp(1.5rem, 2.2vw, 1.75rem)' }}
          fontWeight="700"
          color="#0F3D6E"
          lineHeight="1.35"
        >
          अपनी भाषा चुनें / Choose Your Language
        </Text>
      </Stack>

      {/* Two Equal-Sized Horizontal Language Selection Cards */}
      <SimpleGrid
        columns={{ base: 1, sm: 2 }}
        gap={{ base: '3', md: '4' }}
        w="full"
        maxW="620px"
        role="radiogroup"
        aria-label="Choose Your Language"
      >
        {LANGUAGE_OPTIONS.map((option) => {
          const isSelected = selectedLocale === option.code;
          return (
            <chakra.button
              key={option.code}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => handleSelectOption(option.code)}
              w="full"
              minH={{ base: '84px', sm: '112px', md: '122px' }}
              bg={isSelected ? '#FFF2E6' : '#FFFFFF'}
              borderWidth={isSelected ? '2px' : '1px'}
              borderColor={isSelected ? '#E65100' : '#DCE5EE'}
              borderRadius="16px"
              boxShadow={JIVNARA_SHADOWS.cardAndKpi}
              px={{ base: '4', md: '5' }}
              py="3"
              cursor="pointer"
              textAlign="left"
              transition="all 150ms ease"
              _hover={{
                borderColor: isSelected ? '#E65100' : '#0F3D6E',
                bg: isSelected ? '#FFF2E6' : '#F8FAFC',
              }}
              _focusVisible={{
                outline: '3px solid #0F3D6E',
                outlineOffset: '2px',
              }}
            >
              <Flex alignItems="center" justifyContent="space-between" gap="3" h="full">
                <HStack gap="3" alignItems="center">
                  <Flex
                    alignItems="center"
                    justifyContent="center"
                    w={{ base: '40px', md: '44px' }}
                    h={{ base: '40px', md: '44px' }}
                    borderRadius="full"
                    bg={isSelected ? '#FFFFFF' : '#EBF2F9'}
                    borderWidth="1.5px"
                    borderColor={isSelected ? '#E65100' : '#DCE5EE'}
                    color={isSelected ? '#E65100' : '#0F3D6E'}
                    fontWeight="700"
                    fontSize="1rem"
                    flexShrink={0}
                  >
                    {option.badgeText}
                  </Flex>
                  <Stack gap="0.5">
                    <Text fontSize={{ base: '1rem', md: '1.125rem' }} fontWeight="700" color="#111827" lineHeight="1.35">
                      {option.title}
                    </Text>
                    <Text fontSize="0.8125rem" color="#64748B" lineHeight="1.4">
                      {option.subtitle}
                    </Text>
                  </Stack>
                </HStack>

                <Flex
                  alignItems="center"
                  justifyContent="center"
                  w="22px"
                  h="22px"
                  borderRadius="full"
                  bg={isSelected ? '#E65100' : '#FFFFFF'}
                  borderWidth={isSelected ? '0px' : '1.5px'}
                  borderColor="#CBD5E1"
                  color="#FFFFFF"
                  flexShrink={0}
                >
                  {isSelected ? <LuCheck size={13} strokeWidth={2.5} aria-hidden="true" /> : null}
                </Flex>
              </Flex>
            </chakra.button>
          );
        })}
      </SimpleGrid>

      {/* Primary Continue Button */}
      <Box w="full" maxW="320px" pt="0.5">
        <AppButton
          type="button"
          variant="primary"
          size="lg"
          fullWidth
          style={{ borderRadius: '9999px', minHeight: '48px' }}
          onClick={handleContinue}
          endIcon={<LuArrowRight size={17} strokeWidth={ICON_STROKE_WIDTH} />}
        >
          {selectedLocale === 'hi' ? 'आगे बढ़ें' : 'Continue'}
        </AppButton>
      </Box>
    </Stack>
  );
}
