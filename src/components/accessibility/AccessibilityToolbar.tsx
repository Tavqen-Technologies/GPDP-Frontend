import { HStack } from '@chakra-ui/react';
import { LuContrast } from 'react-icons/lu';
import { useTranslations } from '@/i18n/I18nContext';
import { AppButton } from '@/components/ui/button';
import { usePreferenceStore } from '@/store';
import { ICON_SIZES, ICON_STROKE_WIDTH } from '@/theme';
import { FontSizeControl } from './FontSizeControl';
import { LanguageSwitcher } from './LanguageSwitcher';
import { ReadAloudButton } from './ReadAloudButton';

export interface AccessibilityToolbarProps {
  readTargetId?: string;
  showReadAloud?: boolean;
  showContrastToggle?: boolean;
  size?: 'sm' | 'md';
}

export function AccessibilityToolbar({
  readTargetId = 'main-content',
  showReadAloud = true,
  showContrastToggle = false,
  size = 'sm',
}: AccessibilityToolbarProps) {
  const t = useTranslations('accessibility');
  const highContrast = usePreferenceStore((state) => state.highContrast);
  const setHighContrast = usePreferenceStore((state) => state.setHighContrast);

  return (
    <HStack
      role="region"
      aria-label={t('toolbarLabel')}
      gap="2"
      flexWrap="wrap"
      alignItems="center"
    >
      <FontSizeControl size={size} />
      {showReadAloud ? <ReadAloudButton targetId={readTargetId} size={size} /> : null}
      {showContrastToggle ? (
        <AppButton
          size={size}
          variant={highContrast ? 'secondary' : 'outline'}
          aria-pressed={highContrast}
          startIcon={<LuContrast size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} />}
          onClick={() => setHighContrast(!highContrast)}
        >
          {t('highContrast')}
        </AppButton>
      ) : null}
      <LanguageSwitcher size={size} />
    </HStack>
  );
}
