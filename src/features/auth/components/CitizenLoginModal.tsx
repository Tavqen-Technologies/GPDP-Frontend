import { chakra, HStack, Stack } from '@chakra-ui/react';
import { LuUserPlus } from 'react-icons/lu';
import { Link } from 'react-router-dom';
import { useLocale, useTranslations } from '@/i18n/I18nContext';
import { useState } from 'react';
import { BrandLogo } from '@/components/common/BrandLogo';
import { AppModal } from '@/components/feedback/modal';
import { AppButton } from '@/components/ui/button';
import { ROUTES } from '@/config/routes.config';
import { ICON_STROKE_WIDTH } from '@/theme';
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

  const registerHref = redirectTarget
    ? `${ROUTES.AUTH.REGISTER}?redirect=${encodeURIComponent(redirectTarget)}`
    : ROUTES.AUTH.REGISTER;

  return (
    <AppModal
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      size="sm"
      icon={
        <BrandLogo
          size="36px"
          borderRadius="10px"
          borderColor="#DCE5EE"
          decorative
        />
      }
      title={locale === 'hi' ? 'नागरिक लॉगिन' : 'Citizen Login'}
      description={
        contextMessage ||
        (locale === 'hi'
          ? 'इस नागरिक सेवा का उपयोग करने के लिए कृपया लॉगिन करें।'
          : 'Please sign in to access this protected citizen service.')
      }
      closeLabel={locale === 'hi' ? 'बंद करें' : 'Close'}
      footer={
        <HStack justifyContent="space-between" alignItems="center" flexWrap="wrap" gap="2" w="full">
          <Link
            to={registerHref}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              fontSize: '0.8125rem',
              fontWeight: 700,
              color: '#0F3D6E',
            }}
          >
            <LuUserPlus size={14} strokeWidth={ICON_STROKE_WIDTH} />
            <span>{tAuth('registerCitizenAction')}</span>
          </Link>

          <AppButton size="sm" variant="ghost" onClick={onClose}>
            {locale === 'hi' ? 'ब्राउज़िंग जारी रखें' : 'Continue Browsing'}
          </AppButton>
        </HStack>
      }
    >
      <Stack gap="4">
        {/* Underline tabs for Mobile OTP | Password */}
        <HStack gap="0" borderBottomWidth="1px" borderColor="#E7EDF3" role="tablist">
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
                color={active ? '#E65100' : '#0F3D6E'}
                borderBottomWidth="2px"
                borderColor={active ? '#E65100' : 'transparent'}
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
      </Stack>
    </AppModal>
  );
}
