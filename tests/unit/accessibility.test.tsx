import { act, fireEvent, render, screen } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import type { ReactNode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  FontSizeControl,
  LanguageSwitcher,
  ReadAloudButton,
  SkipToContent,
  VoiceInputButton,
} from '@/components/accessibility';
import { Provider } from '@/components/ui/provider';
import { usePreferenceStore } from '@/store';
import hiMessages from '../../messages/hi.json';

const mockRefresh = vi.fn();

vi.mock('next/navigation', () => ({
  useRouter: () => ({
    refresh: mockRefresh,
    push: vi.fn(),
    replace: vi.fn(),
    back: vi.fn(),
  }),
  usePathname: () => '/citizen',
}));

function renderWithProviders(ui: ReactNode, locale: 'hi' | 'en' = 'hi') {
  return render(
    <NextIntlClientProvider locale={locale} messages={hiMessages}>
      <Provider>{ui}</Provider>
    </NextIntlClientProvider>,
  );
}

describe('Module 05 — Language and Accessibility Controls', () => {
  const originalSpeechSynthesis = window.speechSynthesis;
  const originalUtterance = globalThis.SpeechSynthesisUtterance;
  const windowWithSpeech = window as Window & {
    SpeechRecognition?: unknown;
    webkitSpeechRecognition?: unknown;
  };
  const originalSpeechRec = windowWithSpeech.SpeechRecognition;
  const originalWebkitSpeechRec = windowWithSpeech.webkitSpeechRecognition;

  beforeEach(() => {
    mockRefresh.mockReset();
    usePreferenceStore.getState().resetPreferences();
    document.documentElement.lang = 'hi';
    document.documentElement.dataset.fontScale = 'md';
  });

  afterEach(() => {
    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
      writable: true,
      value: originalSpeechSynthesis,
    });
    globalThis.SpeechSynthesisUtterance = originalUtterance;
    windowWithSpeech.SpeechRecognition = originalSpeechRec;
    windowWithSpeech.webkitSpeechRecognition = originalWebkitSpeechRec;
    vi.restoreAllMocks();
  });

  it('renders SkipToContent link targeting main content', () => {
    renderWithProviders(<SkipToContent />);
    const link = screen.getByRole('link', { name: hiMessages.accessibility.skipToContent });
    expect(link).toHaveAttribute('href', '#main-content');
  });

  it('switches language between Hindi and English without full reload', () => {
    renderWithProviders(<LanguageSwitcher />);

    const englishBtn = screen.getByRole('button', { name: 'English' });
    fireEvent.click(englishBtn);

    expect(usePreferenceStore.getState().locale).toBe('en');
    expect(document.documentElement.lang).toBe('en');
    expect(document.cookie).toContain('NEXT_LOCALE=en');
    expect(mockRefresh).toHaveBeenCalledTimes(1);
  });

  it('cycles font scales with अ-, अ, and अ+ controls', () => {
    renderWithProviders(<FontSizeControl />);

    const decreaseBtn = screen.getByRole('button', {
      name: hiMessages.accessibility.decreaseFont,
    });
    const resetBtn = screen.getByRole('button', {
      name: hiMessages.accessibility.defaultFont,
    });
    const increaseBtn = screen.getByRole('button', {
      name: hiMessages.accessibility.increaseFont,
    });

    expect(usePreferenceStore.getState().fontSize).toBe('md');
    fireEvent.click(increaseBtn);
    expect(usePreferenceStore.getState().fontSize).toBe('lg');
    expect(document.documentElement.dataset.fontScale).toBe('lg');

    fireEvent.click(increaseBtn);
    expect(usePreferenceStore.getState().fontSize).toBe('xl');
    expect(increaseBtn).toBeDisabled();

    fireEvent.click(resetBtn);
    expect(usePreferenceStore.getState().fontSize).toBe('md');

    fireEvent.click(decreaseBtn);
    expect(usePreferenceStore.getState().fontSize).toBe('sm');
    expect(decreaseBtn).toBeDisabled();
  });

  it('handles speech synthesis unsupported fallback and play/pause/resume/stop controls', () => {
    // 1. Unsupported environment
    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
      writable: true,
      value: undefined,
    });
    // Remove 'speechSynthesis' property completely
    delete (window as { speechSynthesis?: unknown }).speechSynthesis;

    const { unmount } = renderWithProviders(
      <ReadAloudButton text="डिजिटल ग्राम पंचायत" />,
    );

    fireEvent.click(
      screen.getByRole('button', { name: hiMessages.accessibility.readAloud }),
    );
    expect(screen.getByText(hiMessages.accessibility.speechUnavailable)).toBeInTheDocument();
    unmount();

    // 2. Supported environment with confidential node exclusion
    const speakMock = vi.fn();
    const pauseMock = vi.fn();
    const resumeMock = vi.fn();
    const cancelMock = vi.fn();

    class MockUtterance {
      text: string;
      lang = 'hi-IN';
      rate = 1;
      voice: SpeechSynthesisVoice | null = null;
      onend: (() => void) | null = null;
      onerror: (() => void) | null = null;
      constructor(text: string) {
        this.text = text;
      }
    }

    globalThis.SpeechSynthesisUtterance =
      MockUtterance as unknown as typeof SpeechSynthesisUtterance;
    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
      writable: true,
      value: {
        speak: speakMock,
        pause: pauseMock,
        resume: resumeMock,
        cancel: cancelMock,
        getVoices: () => [],
      },
    });

    renderWithProviders(
      <div>
        <div id="readable-area">
          <p>सरकारी योजनाएं</p>
          <p data-confidential="true">OTP: 999999</p>
        </div>
        <ReadAloudButton targetId="readable-area" />
      </div>,
    );

    fireEvent.click(
      screen.getByRole('button', { name: hiMessages.accessibility.readAloud }),
    );
    expect(speakMock).toHaveBeenCalledTimes(1);
    const spokenUtterance = speakMock.mock.calls[0]?.[0] as { text: string };
    expect(spokenUtterance.text).toContain('सरकारी योजनाएं');
    expect(spokenUtterance.text).not.toContain('999999');

    fireEvent.click(
      screen.getByRole('button', { name: hiMessages.accessibility.pauseReading }),
    );
    expect(pauseMock).toHaveBeenCalledTimes(1);

    fireEvent.click(
      screen.getByRole('button', { name: hiMessages.accessibility.resumeReading }),
    );
    expect(resumeMock).toHaveBeenCalledTimes(1);

    fireEvent.click(
      screen.getByRole('button', { name: hiMessages.accessibility.stopReading }),
    );
    expect(cancelMock).toHaveBeenCalled();
  });

  it('handles voice input unsupported fallback, permission denied, and editable transcript output', () => {
    delete windowWithSpeech.SpeechRecognition;
    delete windowWithSpeech.webkitSpeechRecognition;

    const onTranscript = vi.fn();
    const { unmount } = renderWithProviders(
      <VoiceInputButton onTranscript={onTranscript} />,
    );

    expect(
      screen.getByRole('button', { name: hiMessages.accessibility.voiceStart }),
    ).toBeDisabled();
    expect(
      screen.getByText(hiMessages.accessibility.voiceUnsupported),
    ).toBeInTheDocument();
    unmount();

    const speechInstances: MockSpeechRecognition[] = [];

    class MockSpeechRecognition {
      lang = 'hi-IN';
      interimResults = false;
      continuous = false;
      onstart: (() => void) | null = null;
      onresult: ((e: unknown) => void) | null = null;
      onerror: ((e: { error: string }) => void) | null = null;
      onend: (() => void) | null = null;
      constructor() {
        speechInstances.push(this);
      }
      start = vi.fn(() => {
        this.onstart?.();
      });
      stop = vi.fn();
      abort = vi.fn();
    }

    windowWithSpeech.SpeechRecognition = MockSpeechRecognition;
    renderWithProviders(<VoiceInputButton onTranscript={onTranscript} />);

    const startBtn = screen.getByRole('button', {
      name: hiMessages.accessibility.voiceStart,
    });
    fireEvent.click(startBtn);
    const activeInstance = speechInstances[0];
    expect(activeInstance).toBeDefined();

    act(() => {
      activeInstance?.onresult?.({
        resultIndex: 0,
        results: [{ isFinal: true, 0: { transcript: 'पेयजल समस्या दर्ज करें' } }],
      });
    });
    expect(onTranscript).toHaveBeenCalledWith('पेयजल समस्या दर्ज करें', {
      isFinal: true,
    });

    act(() => {
      activeInstance?.onerror?.({ error: 'not-allowed' });
    });
    expect(
      screen.getByText(hiMessages.accessibility.voicePermissionDenied),
    ).toBeInTheDocument();
  });
});
