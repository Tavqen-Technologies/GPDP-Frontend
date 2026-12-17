'use client';

import { chakra, HStack } from '@chakra-ui/react';
import { Languages } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import { useTransition } from 'react';
import { SUPPORTED_LOCALES } from '@/i18n/config';
import { persistLocalePreference } from '@/i18n/locale-helper';
import { usePreferenceStore } from '@/store';
import { ICON_SIZES, ICON_STROKE_WIDTH } from '@/theme';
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
  const activeLocale = useLocale() as AppLocale;
  const t = useTranslations('accessibility');
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const setStoredLocale = usePreferenceStore((state) => state.setLocale);

  const handleSelectLocale = (nextLocale: AppLocale) => {
    if (nextLocale === activeLocale) {
      return;
    }

    setStoredLocale(nextLocale);
    persistLocalePreference(nextLocale);
    onLocaleChange?.(nextLocale);

    startTransition(() => {
      router.refresh();
    });
  };

  const minH = size === 'sm' ? '30px' : '38px';

  return (
    <HStack
      role="group"
      aria-label={t('languageLabel')}
      gap="0.5"
      bg="#F6FAFD"
      p="0.5"
      borderRadius="md"
      borderWidth="1px"
      borderColor="#D7E1EB"
      flexShrink={0}
    >
      {showIcon ? (
        <Languages
          size={ICON_SIZES.sm}
          strokeWidth={ICON_STROKE_WIDTH}
          color="#075A95"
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
            disabled={isPending}
            onClick={() => handleSelectLocale(localeCode)}
            minH={minH}
            px="8px"
            borderRadius="sm"
            fontSize="clamp(11.5px, 0.75rem, 13px)"
            whiteSpace="nowrap"
            fontWeight="semibold"
            bg={isSelected ? '#075A95' : 'transparent'}
            color={isSelected ? '#FFFFFF' : '#344553'}
            cursor="pointer"
            transition="all 150ms ease"
            _hover={{
              bg: isSelected ? '#064979' : '#DFE8FF',
              color: isSelected ? '#FFFFFF' : '#174D88',
            }}
          >
            {visibleText}
          </chakra.button>
        );
      })}
    </HStack>
  );
}
