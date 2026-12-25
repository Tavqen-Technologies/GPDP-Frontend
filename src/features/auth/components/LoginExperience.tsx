import { Box, chakra, HStack, SimpleGrid, Stack, Text } from '@chakra-ui/react';
import { LuBuilding2, LuLandmark, LuShieldCheck, LuUser, LuUserPlus } from 'react-icons/lu';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslations } from '@/i18n/I18nContext';
import { useEffect, useState } from 'react';
import { AppButton } from '@/components/ui/button';
import { ROUTES } from '@/config/routes.config';
import { useAuthStore } from '@/store';
import { ICON_STROKE_WIDTH } from '@/theme';
import { getDashboardRoute } from '@/utils/authorization';
import { CitizenLoginFlow } from './CitizenLoginFlow';
import { CitizenPasswordLoginForm } from './CitizenPasswordLoginForm';
import { OfficialPasswordLoginForm } from './OfficialPasswordLoginForm';

export function LoginExperience({
  initialFlow = 'CITIZEN',
}: {
  initialFlow?: 'CITIZEN' | 'OFFICIAL';
}) {
  const navigate = useNavigate();
  const tAuth = useTranslations('auth');
  const status = useAuthStore((state) => state.status);
  const authInitialized = useAuthStore((state) => state.authInitialized);
  const activeRole = useAuthStore((state) => state.activeRole);

  const [selectedFlow, setSelectedFlow] = useState<'CITIZEN' | 'OFFICIAL'>(initialFlow);
  const [citizenMethod, setCitizenMethod] = useState<'OTP' | 'PASSWORD'>('OTP');

  // Authenticated users visiting /login automatically redirect to their respective dashboard
  useEffect(() => {
    if (authInitialized && status === 'authenticated' && activeRole) {
      navigate(getDashboardRoute(activeRole), { replace: true });
    }
  }, [activeRole, authInitialized, navigate, status]);

  const flowTabs: Array<{
    id: 'CITIZEN' | 'OFFICIAL';
    label: string;
    icon: typeof LuUser;
  }> = [
    { id: 'CITIZEN', label: tAuth('citizenLogin'), icon: LuUser },
    { id: 'OFFICIAL', label: tAuth('officialLogin'), icon: LuBuilding2 },
  ];

  return (
    <Stack gap="5">
      {/* Section 5: Compact Centered Card Header */}
      <Stack gap="2" alignItems="center" textAlign="center">
        <Box
          w="48px"
          h="48px"
          borderRadius="14px"
          bg="#E4F3FF"
          color="#075A95"
          display="inline-flex"
          alignItems="center"
          justifyContent="center"
          borderWidth="1px"
          borderColor="#D7E1EB"
        >
          <LuLandmark size={24} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
        </Box>
        <Stack gap="0.5">
          <Text
            as="h1"
            fontSize={{ base: '1.375rem', md: '1.5rem' }}
            fontWeight="700"
            color="#191D20"
            lineHeight="1.3"
          >
            {tAuth('welcomeHeading')}
          </Text>
          <Text fontSize="0.875rem" color="#566779" lineHeight="1.5">
            {tAuth('welcomeSubtitle')}
          </Text>
        </Stack>
      </Stack>

      {/* Section 6: Exact Two Equal-Width Prominent Primary Segmented Tabs */}
      <SimpleGrid
        columns={2}
        gap="1.5"
        bg="#F6FAFD"
        p="1.5"
        borderRadius="14px"
        borderWidth="1px"
        borderColor="#D7E1EB"
        role="tablist"
        aria-label={tAuth('selectLoginType')}
      >
        {flowTabs.map((tab) => {
          const IconComp = tab.icon;
          const active = selectedFlow === tab.id;
          return (
            <AppButton
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              size="md"
              fullWidth
              variant={active ? 'primary' : 'ghost'}
              onClick={() => setSelectedFlow(tab.id)}
              startIcon={<IconComp size={16} strokeWidth={ICON_STROKE_WIDTH} />}
            >
              {tab.label}
            </AppButton>
          );
        })}
      </SimpleGrid>

      {selectedFlow === 'CITIZEN' ? (
        <Stack gap="4">
          {/* Section 7: Secondary Underline Sub-Tabs (visually distinct from role tabs) */}
          <HStack
            gap="0"
            borderBottomWidth="1px"
            borderColor="#E6EDF4"
            role="tablist"
            aria-label={tAuth('citizenLogin')}
          >
            {(
              [
                { id: 'OTP', label: tAuth('citizenOtpMethod') },
                { id: 'PASSWORD', label: tAuth('citizenPasswordMethod') },
              ] as const
            ).map((method) => {
              const active = citizenMethod === method.id;
              return (
                <chakra.button
                  key={method.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setCitizenMethod(method.id)}
                  flex="1"
                  py="2.5"
                  px="2"
                  fontSize="0.875rem"
                  fontWeight={active ? '700' : '600'}
                  color={active ? '#075A95' : '#566779'}
                  borderBottomWidth="2px"
                  borderColor={active ? '#075A95' : 'transparent'}
                  mb="-1px"
                  cursor="pointer"
                  transition="all 150ms ease"
                  _hover={{ color: '#075A95' }}
                >
                  {method.label}
                </chakra.button>
              );
            })}
          </HStack>

          {citizenMethod === 'OTP' ? (
            <CitizenLoginFlow embedded />
          ) : (
            <CitizenPasswordLoginForm />
          )}

          {/* Section 7C: Clean Registration Link */}
          <HStack justifyContent="center" alignItems="center" flexWrap="wrap" gap="1.5" pt="1">
            <Text fontSize="0.875rem" color="#566779">
              {tAuth('registerLead')}
            </Text>
            <Link
              to={ROUTES.AUTH.REGISTER}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                fontSize: '0.875rem',
                fontWeight: 700,
                color: '#075A95',
              }}
            >
              <LuUserPlus size={15} strokeWidth={ICON_STROKE_WIDTH} />
              <span>{tAuth('registerCitizenAction')}</span>
            </Link>
          </HStack>
        </Stack>
      ) : (
        <OfficialPasswordLoginForm />
      )}

      {/* Section 11: Subtle Login Card Security Footer */}
      <Stack
        gap="0.5"
        pt="3.5"
        borderTopWidth="1px"
        borderColor="#E6EDF4"
        alignItems="center"
        textAlign="center"
      >
        <HStack gap="1.5" color="#075A95">
          <LuShieldCheck size={15} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
          <Text fontSize="0.75rem" fontWeight="700" color="#23374B">
            {tAuth('secureAuthTitle')}
          </Text>
        </HStack>
        <Text fontSize="0.75rem" color="#566779">
          {tAuth('poweredByTavqen')}
        </Text>
      </Stack>
    </Stack>
  );
}
