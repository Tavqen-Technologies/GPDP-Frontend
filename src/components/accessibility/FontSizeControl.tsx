'use client';

import { chakra, HStack } from '@chakra-ui/react';
import { useTranslations } from 'next-intl';
import { type FontSizePreference, usePreferenceStore } from '@/store';

const FONT_SCALE_ORDER: readonly FontSizePreference[] = ['sm', 'md', 'lg', 'xl'];

export interface FontSizeControlProps {
  size?: 'sm' | 'md';
  notation?: 'hindi' | 'latin';
}

export function FontSizeControl({ size = 'sm', notation = 'hindi' }: FontSizeControlProps) {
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
    if (prevScale) applyFontSize(prevScale);
  };

  const handleReset = () => applyFontSize('md');

  const handleIncrease = () => {
    if (!canIncrease) return;
    const nextScale = FONT_SCALE_ORDER[currentIndex + 1];
    if (nextScale) applyFontSize(nextScale);
  };

  const minH = size === 'sm' ? '30px' : '38px';
  const minW = size === 'sm' ? '26px' : '38px';

  return (
    <HStack
      role="group"
      aria-label={t('fontSizeGroupLabel')}
      gap="0.5"
      bg="#FAF8F5"
      p="0.5"
      borderRadius="md"
      borderWidth="1px"
      borderColor="#E5E0D8"
      flexShrink={0}
    >
      <chakra.button
        type="button"
        aria-label={t('decreaseFont')}
        title={t('decreaseFont')}
        disabled={!canDecrease}
        onClick={handleDecrease}
        minH={minH}
        minW={minW}
        px="6px"
        borderRadius="sm"
        fontSize="clamp(11.5px, 0.75rem, 13px)"
        whiteSpace="nowrap"
        fontWeight="semibold"
        bg={fontSize === 'sm' ? 'action.primary' : 'transparent'}
        color={fontSize === 'sm' ? '#FFFFFF' : '#334155'}
        cursor="pointer"
        _disabled={{ opacity: 0.45, cursor: 'not-allowed' }}
        _hover={{
          bg: fontSize === 'sm' ? 'action.primary.hover' : '#F5EFE8',
          color: fontSize === 'sm' ? '#FFFFFF' : '#7D451B',
        }}
      >
        {notation === 'latin' ? 'A-' : 'अ-'}
      </chakra.button>

      <chakra.button
        type="button"
        aria-label={t('defaultFont')}
        title={t('defaultFont')}
        aria-pressed={fontSize === 'md'}
        onClick={handleReset}
        minH={minH}
        minW={minW}
        px="6px"
        borderRadius="sm"
        fontSize="clamp(11.5px, 0.75rem, 13px)"
        whiteSpace="nowrap"
        fontWeight="bold"
        bg={fontSize === 'md' ? 'action.primary' : 'transparent'}
        color={fontSize === 'md' ? '#FFFFFF' : '#334155'}
        cursor="pointer"
        _hover={{
          bg: fontSize === 'md' ? 'action.primary.hover' : '#F5EFE8',
          color: fontSize === 'md' ? '#FFFFFF' : '#7D451B',
        }}
      >
        {notation === 'latin' ? 'A' : 'अ'}
      </chakra.button>

      <chakra.button
        type="button"
        aria-label={t('increaseFont')}
        title={t('increaseFont')}
        disabled={!canIncrease}
        onClick={handleIncrease}
        minH={minH}
        minW={minW}
        px="6px"
        borderRadius="sm"
        fontSize="clamp(11.5px, 0.75rem, 13px)"
        whiteSpace="nowrap"
        fontWeight="semibold"
        bg={fontSize === 'lg' || fontSize === 'xl' ? 'action.primary' : 'transparent'}
        color={fontSize === 'lg' || fontSize === 'xl' ? '#FFFFFF' : '#334155'}
        cursor="pointer"
        _disabled={{ opacity: 0.45, cursor: 'not-allowed' }}
        _hover={{
          bg: fontSize === 'lg' || fontSize === 'xl' ? 'action.primary.hover' : '#F5EFE8',
          color: fontSize === 'lg' || fontSize === 'xl' ? '#FFFFFF' : '#7D451B',
        }}
      >
        {notation === 'latin' ? 'A+' : 'अ+'}
      </chakra.button>
    </HStack>
  );
}
