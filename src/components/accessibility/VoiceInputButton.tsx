'use client';

import { Box, HStack, Stack, Text } from '@chakra-ui/react';
import { Mic, MicOff } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { AppButton } from '@/components/ui/button';
import { ICON_SIZES, ICON_STROKE_WIDTH } from '@/theme';
import type { AppLocale } from '@/types';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  [index: number]: SpeechRecognitionAlternativeLike | undefined;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionErrorEventLike {
  error: string;
}

interface SpeechRecognitionInstanceLike {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onstart: (() => void) | null;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionInstanceLike;

interface WindowWithSpeechRecognition extends Window {
  SpeechRecognition?: SpeechRecognitionConstructor;
  webkitSpeechRecognition?: SpeechRecognitionConstructor;
}

export interface VoiceInputButtonProps {
  onTranscript: (transcript: string, meta: { isFinal: boolean }) => void;
  locale?: AppLocale;
  size?: 'sm' | 'md';
  showDisclaimer?: boolean;
  disabled?: boolean;
}

const subscribeNoop = () => () => {};

function getSpeechRecognitionConstructor(): SpeechRecognitionConstructor | null {
  if (typeof window === 'undefined') {
    return null;
  }
  const speechWindow = window as WindowWithSpeechRecognition;
  return speechWindow.SpeechRecognition ?? speechWindow.webkitSpeechRecognition ?? null;
}

export function VoiceInputButton({
  onTranscript,
  locale,
  size = 'sm',
  showDisclaimer = false,
  disabled = false,
}: VoiceInputButtonProps) {
  const t = useTranslations('accessibility');
  const intlLocale = useLocale() as AppLocale;
  const activeLocale = locale ?? intlLocale;
  const pathname = usePathname();
  const isClient = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false
  );
  const [isListening, setIsListening] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isError, setIsError] = useState(false);
  const recognitionRef = useRef<SpeechRecognitionInstanceLike | null>(null);

  const RecognitionCtor = isClient ? getSpeechRecognitionConstructor() : null;
  const isSupported = Boolean(RecognitionCtor);

  useEffect(() => {
    return () => {
      recognitionRef.current?.abort();
      recognitionRef.current = null;
    };
  }, [pathname]);

  const handleStopRecording = () => {
    recognitionRef.current?.stop();
    setIsListening(false);
  };

  const handleStartRecording = () => {
    if (!RecognitionCtor) {
      setIsError(true);
      setStatusMessage(t('voiceUnsupported'));
      return;
    }

    try {
      setIsError(false);
      setStatusMessage(null);
      const recognition = new RecognitionCtor();
      recognition.lang = activeLocale === 'hi' ? 'hi-IN' : 'en-IN';
      recognition.interimResults = true;
      recognition.continuous = false;

      recognition.onstart = () => {
        setIsListening(true);
      };

      recognition.onresult = (event) => {
        const finalParts: string[] = [];
        let hasFinal = false;

        for (let i = event.resultIndex; i < event.results.length; i += 1) {
          const result = event.results[i];
          const text = result?.[0]?.transcript?.trim();
          if (text) {
            finalParts.push(text);
          }
          if (result?.isFinal) {
            hasFinal = true;
          }
        }

        const joined = finalParts.join(' ').trim();
        if (joined) {
          onTranscript(joined, { isFinal: hasFinal });
        }
      };

      recognition.onerror = (event) => {
        setIsListening(false);
        setIsError(true);
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          setStatusMessage(t('voicePermissionDenied'));
        } else {
          setStatusMessage(t('voiceUnsupported'));
        }
      };

      recognition.onend = () => {
        setIsListening(false);
        recognitionRef.current = null;
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch {
      setIsListening(false);
      setIsError(true);
      setStatusMessage(t('voiceUnsupported'));
    }
  };

  return (
    <Stack gap="1.5">
      <HStack gap="2" flexWrap="wrap" alignItems="center">
        <AppButton
          size={size}
          variant={isListening ? 'danger' : 'outline'}
          disabled={disabled || (isClient && !isSupported)}
          startIcon={
            isListening ? (
              <MicOff size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} />
            ) : (
              <Mic size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} />
            )
          }
          aria-pressed={isListening}
          onClick={isListening ? handleStopRecording : handleStartRecording}
        >
          {isListening ? t('voiceStop') : t('voiceStart')}
        </AppButton>

        {isListening ? (
          <HStack role="status" aria-live="polite" gap="1.5">
            <Box
              w="2.5"
              h="2.5"
              borderRadius="full"
              bg="status.error"
              aria-hidden="true"
            />
            <Text textStyle="caption" color="status.error" fontWeight="semibold">
              {t('voiceListening')}
            </Text>
          </HStack>
        ) : null}
      </HStack>

      {isClient && !isSupported ? (
        <Text role="status" aria-live="polite" textStyle="caption" color="fg.muted">
          {t('voiceUnsupported')}
        </Text>
      ) : null}

      {statusMessage && isSupported ? (
        <Text
          role="status"
          aria-live="polite"
          textStyle="caption"
          color={isError ? 'status.error' : 'fg.muted'}
        >
          {statusMessage}
        </Text>
      ) : null}

      {showDisclaimer ? (
        <Text textStyle="caption" color="fg.subtle">
          {t('voiceDisclaimer')}
        </Text>
      ) : null}
    </Stack>
  );
}
