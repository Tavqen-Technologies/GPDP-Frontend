'use client';

import { HStack } from '@chakra-ui/react';
import { Languages } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import { useTransition } from 'react';
import { AppButton } from '@/components/ui/button';
import { LOCALE_COOKIE_NAME, SUPPORTED_LOCALES } from '@/i18n/config';
import { usePreferenceStore } from '@/store';
import { ICON_SIZES, ICON_STROKE_WIDTH } from '@/theme';
import type { AppLocale } from '@/types';

export interface LanguageSwitcherProps {
  size?: 'sm' | 'md';
  showIcon?: boolean;
  onLocaleChange?: (locale: AppLocale) => void;
}

export function LanguageSwitcher({
  size = 'sm',
  showIcon = true,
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
    document.documentElement.lang = nextLocale;
    document.cookie = `${LOCALE_COOKIE_NAME}=${nextLocale}; path=/; max-age=31536000; SameSite=Lax`;
    onLocaleChange?.(nextLocale);

    startTransition(() => {
      router.refresh();
    });
  };

  return (
    <HStack
      role="group"
      aria-label={t('languageLabel')}
      gap="1"
      bg="bg.surface"
      p="0.5"
      borderRadius="md"
      borderWidth="1px"
      borderColor="border.default"
      flexShrink={0}
    >
      {showIcon ? (
        <Languages
          size={ICON_SIZES.sm}
          strokeWidth={ICON_STROKE_WIDTH}
          aria-hidden="true"
          style={{ marginInlineStart: '6px', marginInlineEnd: '2px' }}
        />
      ) : null}
      {SUPPORTED_LOCALES.map((localeCode) => {
        const isSelected = activeLocale === localeCode;
        const label = localeCode === 'hi' ? t('hindi') : t('english');

        return (
          <AppButton
            key={localeCode}
            size={size}
            variant={isSelected ? 'primary' : 'ghost'}
            aria-pressed={isSelected}
            disabled={isPending}
            onClick={() => handleSelectLocale(localeCode)}
          >
            {label}
          </AppButton>
        );
      })}
    </HStack>
  );
}
