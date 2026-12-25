import { Box, chakra, HStack, Stack, Text } from '@chakra-ui/react';
import { LuLandmark, LuUserPlus, LuX } from 'react-icons/lu';
import { Link } from 'react-router-dom';
import { useLocale, useTranslations } from '@/i18n/I18nContext';
import { useState } from 'react';
import { AppButton } from '@/components/ui/button';
import { ROUTES } from '@/config/routes.config';
import { ICON_STROKE_WIDTH, JIVNARA_SHADOWS } from '@/theme';
import type { AppLocale } from '@/types';
import { CitizenLoginFlow } from './CitizenLoginFlow';
import { CitizenPasswordLoginForm } from './CitizenPasswordLoginForm';

export interface CitizenLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthenticated: () => void;
  contextMessage?: string;
  redirectTarget?: string;
}

/**
 * C02 — Contextual Citizen Login Modal triggered when guests access protected citizen actions.
 * Preserves scroll position on close and navigates to the selected record/service after login.
 */
export function CitizenLoginModal({
  isOpen,
  onClose,
  onAuthenticated,
  contextMessage,
  redirectTarget,
}: CitizenLoginModalProps) {
  const locale = useLocale() as AppLocale;
  const tAuth = useTranslations('auth');
  const [method, setMethod] = useState<'OTP' | 'PASSWORD'>('OTP');

  if (!isOpen) return null;

  const registerHref = redirectTarget
    ? `${ROUTES.AUTH.REGISTER}?redirect=${encodeURIComponent(redirectTarget)}`
    : ROUTES.AUTH.REGISTER;

  return (
    <Box
      position="fixed"
      inset="0"
      zIndex={1500}
      bg="#10294B52"
      backdropFilter="blur(4px)"
      display="flex"
      alignItems="center"
      justifyContent="center"
      p="4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="citizen-login-modal-title"
    >
      <Box
        w="full"
        maxW="460px"
        bg="#FFFFFF"
        borderRadius="18px"
        borderWidth="1px"
        borderColor="#E6EDF4"
        boxShadow={JIVNARA_SHADOWS.dialog}
        p={{ base: '20px', md: '26px' }}
      >
        <Stack gap="4">
          <HStack justifyContent="space-between" alignItems="flex-start" gap="3">
            <HStack gap="3">
              <Box
                w="42px"
                h="42px"
                borderRadius="12px"
                bg="#E4F3FF"
                color="#075A95"
                display="inline-flex"
                alignItems="center"
                justifyContent="center"
                flexShrink={0}
              >
                <LuLandmark size={20} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
              </Box>
              <Stack gap="0.5">
                <Text
                  id="citizen-login-modal-title"
                  as="h2"
                  fontSize="1.125rem"
                  fontWeight="700"
                  color="#191D20"
                >
                  {locale === 'hi' ? 'नागरिक लॉगिन' : 'Citizen Login'}
                </Text>
                <Text fontSize="0.8125rem" color="#566779" lineHeight="1.45">
                  {contextMessage ||
                    (locale === 'hi'
                      ? 'इस नागरिक सेवा का उपयोग करने के लिए कृपया लॉगिन करें।'
                      : 'Please sign in to access this protected citizen service.')}
                </Text>
              </Stack>
            </HStack>

            <chakra.button
              type="button"
              onClick={onClose}
              aria-label={locale === 'hi' ? 'बंद करें' : 'Close'}
              color="#566779"
              p="1.5"
              borderRadius="8px"
              cursor="pointer"
              _hover={{ bg: '#F6FAFD', color: '#191D20' }}
            >
              <LuX size={18} />
            </chakra.button>
          </HStack>

          {/* Underline tabs for Mobile OTP | Password */}
          <HStack gap="0" borderBottomWidth="1px" borderColor="#E6EDF4" role="tablist">
            {(
              [
                { id: 'OTP', label: tAuth('citizenOtpMethod') },
                { id: 'PASSWORD', label: tAuth('citizenPasswordMethod') },
              ] as const
            ).map((tab) => {
              const active = method === tab.id;
              return (
                <chakra.button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setMethod(tab.id)}
                  flex="1"
                  py="2"
                  fontSize="0.875rem"
                  fontWeight={active ? '700' : '600'}
                  color={active ? '#075A95' : '#566779'}
                  borderBottomWidth="2px"
                  borderColor={active ? '#075A95' : 'transparent'}
                  mb="-1px"
                  cursor="pointer"
                >
                  {tab.label}
                </chakra.button>
              );
            })}
          </HStack>

          {method === 'OTP' ? (
            <CitizenLoginFlow embedded onSuccess={onAuthenticated} />
          ) : (
            <CitizenPasswordLoginForm onSuccess={onAuthenticated} />
          )}

          <HStack
            justifyContent="space-between"
            alignItems="center"
            flexWrap="wrap"
            gap="2"
            pt="3"
            borderTopWidth="1px"
            borderColor="#E6EDF4"
          >
            <Link
              to={registerHref}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                fontSize: '0.8125rem',
                fontWeight: 700,
                color: '#075A95',
              }}
            >
              <LuUserPlus size={14} strokeWidth={ICON_STROKE_WIDTH} />
              <span>{tAuth('registerCitizenAction')}</span>
            </Link>

            <AppButton size="sm" variant="ghost" onClick={onClose}>
              {locale === 'hi' ? 'ब्राउज़िंग जारी रखें' : 'Continue Browsing'}
            </AppButton>
          </HStack>
        </Stack>
      </Box>
    </Box>
  );
}
