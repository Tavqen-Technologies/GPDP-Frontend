import { chakra, HStack } from '@chakra-ui/react';
import { LuLanguages } from 'react-icons/lu';
import { SUPPORTED_LOCALES } from '@/i18n/config';
import { useLocale, useTranslations } from '@/i18n/I18nContext';
import { persistLocalePreference } from '@/i18n/locale-helper';
import { usePreferenceStore } from '@/store';
import { ICON_SIZES } from '@/theme';
import type { AppLocale } from '@/types';

export interface LanguageSwitcherProps {
  size?: 'sm' | 'md';
  showIcon?: boolean;
  shortLabels?: boolean;
  onLocaleChange?: (locale: AppLocale) => void;
}

export function LanguageSwitcher({
  size = 'sm',
  showIcon = true,
  shortLabels = false,
  onLocaleChange,
}: LanguageSwitcherProps) {
  const activeLocale = useLocale();
  const t = useTranslations('accessibility');
  const setStoredLocale = usePreferenceStore((state) => state.setLocale);

  const handleSelectLocale = (nextLocale: AppLocale) => {
    if (nextLocale === activeLocale) {
      return;
    }

    setStoredLocale(nextLocale);
    persistLocalePreference(nextLocale);
    onLocaleChange?.(nextLocale);
  };

  const minH = size === 'sm' ? '30px' : '38px';

  return (
    <HStack
      role="group"
      aria-label={t('languageLabel')}
      gap="0.5"
      bg="#EBF2F9"
      p="0.5"
      borderRadius="md"
      borderWidth="1px"
      borderColor="#DCE5EE"
      flexShrink={0}
    >
      {showIcon ? (
        <LuLanguages
          size={ICON_SIZES.sm}
          color="#0F3D6E"
          aria-hidden="true"
          style={{ marginInlineStart: '6px', marginInlineEnd: '2px' }}
        />
      ) : null}
      {SUPPORTED_LOCALES.map((localeCode) => {
        const isSelected = activeLocale === localeCode;
        const ariaLabel = localeCode === 'hi' ? t('hindi') : t('english');
        const visibleText = shortLabels ? (localeCode === 'hi' ? t('hindi') : 'EN') : ariaLabel;

        return (
          <chakra.button
            key={localeCode}
            type="button"
            aria-label={ariaLabel}
            aria-pressed={isSelected}
            onClick={() => handleSelectLocale(localeCode)}
            minH={minH}
            px="8px"
            borderRadius="sm"
            fontSize="clamp(11.5px, 0.75rem, 13px)"
            whiteSpace="nowrap"
            fontWeight="semibold"
            bg={isSelected ? '#0F3D6E' : 'transparent'}
            color={isSelected ? '#FFFFFF' : '#111827'}
            cursor="pointer"
            transition="all 150ms ease"
            _hover={{
              bg: isSelected ? '#0B2E54' : '#EBF2F9',
              color: isSelected ? '#FFFFFF' : '#0F3D6E',
            }}
          >
            {visibleText}
          </chakra.button>
        );
      })}
    </HStack>
  );
}
