import { HStack, Text } from '@chakra-ui/react';
import { LuPause, LuPlay, LuSquare, LuVolume2 } from 'react-icons/lu';
import { useLocation } from 'react-router-dom';
import { useLocale, useTranslations } from '@/i18n/I18nContext';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { AppButton } from '@/components/ui/button';
import { ICON_SIZES, ICON_STROKE_WIDTH } from '@/theme';
import type { AppLocale } from '@/types';

export interface ReadAloudButtonProps {
  targetId?: string;
  text?: string;
  locale?: AppLocale;
  size?: 'sm' | 'md';
}

type SpeechStatus = 'idle' | 'speaking' | 'paused';

const subscribeNoop = () => () => {};

function extractSafeReadableText(targetId: string): string {
  const root = document.getElementById(targetId);
  if (!root) return '';

  const clone = root.cloneNode(true) as HTMLElement;
  clone
    .querySelectorAll(
      '[data-confidential="true"], [data-sensitive="true"], [aria-hidden="true"], input[type="password"], script, style',
    )
    .forEach((node) => node.remove());

  return (clone.textContent ?? '').replace(/\s+/g, ' ').trim();
}

export function ReadAloudButton({
  targetId = 'main-content',
  text,
  locale,
  size = 'sm',
}: ReadAloudButtonProps) {
  const t = useTranslations('accessibility');
  const intlLocale = useLocale() as AppLocale;
  const activeLocale = locale ?? intlLocale;
  const { pathname } = useLocation();
  const isClient = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false,
  );
  const [status, setStatus] = useState<SpeechStatus>('idle');
  const [feedback, setFeedback] = useState<string | null>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  const isSupported =
    isClient &&
    typeof window !== 'undefined' &&
    Boolean(window.speechSynthesis) &&
    typeof SpeechSynthesisUtterance !== 'undefined';

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined') {
        window.speechSynthesis?.cancel?.();
      }
      utteranceRef.current = null;
    };
  }, [pathname]);

  const stopSpeech = () => {
    if (typeof window !== 'undefined') {
      window.speechSynthesis?.cancel?.();
    }
    utteranceRef.current = null;
    setStatus('idle');
  };

  const handlePlay = () => {
    if (!isSupported) {
      setFeedback(t('speechUnavailable'));
      return;
    }

    const contentToSpeak = (text ?? extractSafeReadableText(targetId)).trim();
    if (!contentToSpeak) {
      setFeedback(t('noReadableText'));
      return;
    }

    try {
      setFeedback(null);
      window.speechSynthesis.cancel();

      const utterance = new SpeechSynthesisUtterance(contentToSpeak);
      utterance.lang = activeLocale === 'hi' ? 'hi-IN' : 'en-IN';
      utterance.rate = 0.95;

      const availableVoices =
        typeof window.speechSynthesis.getVoices === 'function'
          ? window.speechSynthesis.getVoices()
          : [];
      const matchingVoice = availableVoices.find((voice) =>
        voice.lang.toLowerCase().startsWith(activeLocale.toLowerCase()),
      );
      if (matchingVoice) {
        utterance.voice = matchingVoice;
      }

      utterance.onend = () => {
        utteranceRef.current = null;
        setStatus('idle');
      };
      utterance.onerror = () => {
        utteranceRef.current = null;
        setStatus('idle');
        setFeedback(t('speechUnavailable'));
      };

      utteranceRef.current = utterance;
      setStatus('speaking');
      window.speechSynthesis.speak(utterance);
    } catch {
      setStatus('idle');
      setFeedback(t('speechUnavailable'));
    }
  };

  const handlePause = () => {
    if (!isSupported) return;
    window.speechSynthesis.pause();
    setStatus('paused');
  };

  const handleResume = () => {
    if (!isSupported) return;
    window.speechSynthesis.resume();
    setStatus('speaking');
  };

  return (
    <HStack gap="1.5" flexWrap="wrap" alignItems="center">
      {status === 'idle' ? (
        <AppButton
          size={size}
          variant="outline"
          startIcon={<LuVolume2 size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} />}
          onClick={handlePlay}
          aria-label={t('readAloud')}
        >
          {t('readAloud')}
        </AppButton>
      ) : null}

      {status === 'speaking' ? (
        <>
          <AppButton
            size={size}
            variant="secondary"
            startIcon={<LuPause size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} />}
            onClick={handlePause}
            aria-label={t('pauseReading')}
          >
            {t('pauseReading')}
          </AppButton>
          <AppButton
            size={size}
            variant="outline"
            startIcon={<LuSquare size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} />}
            onClick={stopSpeech}
            aria-label={t('stopReading')}
          >
            {t('stopReading')}
          </AppButton>
        </>
      ) : null}

      {status === 'paused' ? (
        <>
          <AppButton
            size={size}
            variant="primary"
            startIcon={<LuPlay size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} />}
            onClick={handleResume}
            aria-label={t('resumeReading')}
          >
            {t('resumeReading')}
          </AppButton>
          <AppButton
            size={size}
            variant="outline"
            startIcon={<LuSquare size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} />}
            onClick={stopSpeech}
            aria-label={t('stopReading')}
          >
            {t('stopReading')}
          </AppButton>
        </>
      ) : null}

      {feedback ? (
        <Text role="status" aria-live="polite" textStyle="caption" color="status.warning">
          {feedback}
        </Text>
      ) : null}
    </HStack>
  );
}
