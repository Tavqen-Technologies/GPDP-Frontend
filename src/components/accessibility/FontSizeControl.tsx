'use client';

import { HStack } from '@chakra-ui/react';
import { useTranslations } from 'next-intl';
import { AppButton } from '@/components/ui/button';
import { type FontSizePreference, usePreferenceStore } from '@/store';

const FONT_SCALE_ORDER: readonly FontSizePreference[] = ['sm', 'md', 'lg', 'xl'];

export interface FontSizeControlProps {
  size?: 'sm' | 'md';
}

export function FontSizeControl({ size = 'sm' }: FontSizeControlProps) {
  const t = useTranslations('accessibility');
  const fontSize = usePreferenceStore((state) => state.fontSize);
  const setFontSize = usePreferenceStore((state) => state.setFontSize);

  const currentIndex = FONT_SCALE_ORDER.indexOf(fontSize);
  const canDecrease = currentIndex > 0;
  const canIncrease = currentIndex < FONT_SCALE_ORDER.length - 1;

  const applyFontSize = (next: FontSizePreference) => {
    setFontSize(next);
    if (typeof document !== 'undefined') {
      document.documentElement.dataset.fontScale = next;
    }
  };

  const handleDecrease = () => {
    if (!canDecrease) return;
    const prevScale = FONT_SCALE_ORDER[currentIndex - 1];
    if (prevScale) {
      applyFontSize(prevScale);
    }
  };

  const handleReset = () => {
    applyFontSize('md');
  };

  const handleIncrease = () => {
    if (!canIncrease) return;
    const nextScale = FONT_SCALE_ORDER[currentIndex + 1];
    if (nextScale) {
      applyFontSize(nextScale);
    }
  };

  const minHeight = size === 'sm' ? '32px' : '40px';

  return (
    <HStack
      role="group"
      aria-label={t('fontSizeGroupLabel')}
      gap="1"
      bg="bg.surface"
      p="0.5"
      borderRadius="md"
      borderWidth="1px"
      borderColor="border.default"
      flexShrink={0}
    >
      <AppButton
        size={size}
        variant="ghost"
        aria-label={t('decreaseFont')}
        title={t('decreaseFont')}
        disabled={!canDecrease}
        style={{ paddingInline: '10px', minHeight }}
        onClick={handleDecrease}
      >
        अ-
      </AppButton>
      <AppButton
        size={size}
        variant={fontSize === 'md' ? 'secondary' : 'ghost'}
        aria-label={t('defaultFont')}
        title={t('defaultFont')}
        aria-pressed={fontSize === 'md'}
        style={{ paddingInline: '10px', minHeight }}
        onClick={handleReset}
      >
        अ
      </AppButton>
      <AppButton
        size={size}
        variant="ghost"
        aria-label={t('increaseFont')}
        title={t('increaseFont')}
        disabled={!canIncrease}
        style={{ paddingInline: '10px', minHeight }}
        onClick={handleIncrease}
      >
        अ+
      </AppButton>
    </HStack>
  );
}
